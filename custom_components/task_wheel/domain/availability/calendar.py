"""Anwesenheit einer Person: Regeln kombiniert, Fensterabfrage und Vorschau."""

import datetime as dt
from collections.abc import Iterator, Sequence
from dataclasses import dataclass, field

from ...const.defaults import DEFAULT_PREVIEW_WEEKS
from ...const.keys import ERR_ORDER, ERR_RANGE
from ...const.limits import (
    AVAILABILITY_WINDOW_MAX_DAYS,
    ONE_DAY,
    PREVIEW_WEEKS_MAX,
    PREVIEW_WEEKS_MIN,
    WEEKDAY_COUNT,
)
from ..models import AbsenceConfig, Person, PresentOnceException
from ..validation import ensure, ensure_range
from .factory import AvailabilityRuleFactory
from .rule import AvailabilityRule

_FIELD_WINDOW = "window"
_FIELD_WEEKS = "weeks"


@dataclass(slots=True, frozen=True)
class DayPresence:
    """Anwesenheit an einem Kalendertag (Zeile der Vorschau)."""

    day: dt.date
    present: bool


@dataclass(slots=True, frozen=True)
class PersonAvailability:
    """Anwesend ist eine Person an einem Tag, wenn **keine** Regel sie abwesend meldet.

    Eine Ausnahme-Anwesenheit hebt jede Abwesenheit an ihren Tagen auf.
    """

    rules: Sequence[AvailabilityRule]
    exceptions: Sequence[PresentOnceException] = ()
    # Merkt sich je Fenster, ob jemand anwesend ist (viele Aufgaben fragen dasselbe Fenster ab).
    _window_cache: dict[tuple[dt.date, dt.date], bool] = field(
        default_factory=dict, init=False, repr=False, compare=False
    )
    # Dasselbe für die Zahl anwesender Tage (Kapazität)
    _count_cache: dict[tuple[dt.date, dt.date], int] = field(
        default_factory=dict, init=False, repr=False, compare=False
    )

    @classmethod
    def of(
        cls, person: Person, factory: AvailabilityRuleFactory | None = None
    ) -> "PersonAvailability":
        """Baut die Anwesenheit aus den Regeln der Person."""
        return cls.of_rules(person.absences, factory)

    @classmethod
    def of_rules(
        cls, absences: Sequence[AbsenceConfig], factory: AvailabilityRuleFactory | None = None
    ) -> "PersonAvailability":
        """Baut die Anwesenheit aus Abwesenheitsregeln, die noch zu keiner Person gehören.

        Ausnahme-Anwesenheiten werden von den Abwesenheitsregeln getrennt.
        """
        exceptions = tuple(item for item in absences if isinstance(item, PresentOnceException))
        rules = tuple(item for item in absences if not isinstance(item, PresentOnceException))
        return cls((factory or AvailabilityRuleFactory()).create_all(rules), exceptions)

    def is_present(self, day: dt.date) -> bool:
        """Anwesend am Tag `day`."""
        return any(item.covers(day) for item in self.exceptions) or all(
            rule.is_present(day) for rule in self.rules
        )

    def days(self, start: dt.date, end: dt.date) -> Iterator[DayPresence]:
        """Liefert die Anwesenheit je Tag von `start` bis `end` (einschließlich).

        Raises:
            ValidationError: Das Fenster ist verkehrt herum oder länger als erlaubt.
        """
        ensure(start <= end, _FIELD_WINDOW, ERR_ORDER)
        ensure((end - start).days < AVAILABILITY_WINDOW_MAX_DAYS, _FIELD_WINDOW, ERR_RANGE)
        day = start
        while day <= end:
            yield DayPresence(day, self.is_present(day))
            day += ONE_DAY

    def present_in_window(self, start: dt.date, end: dt.date) -> bool:
        """Anwesend an mindestens einem Tag im Fenster (Kandidatenregel, KONZEPT §5)."""
        key = (start, end)
        if key not in self._window_cache:
            self._window_cache[key] = any(entry.present for entry in self.days(start, end))
        return self._window_cache[key]

    def present_day_count(self, start: dt.date, end: dt.date) -> int:
        """Anzahl anwesender Tage im Fenster (Grundlage der Kapazität, KONZEPT §5.3)."""
        key = (start, end)
        if key not in self._count_cache:
            self._count_cache[key] = sum(entry.present for entry in self.days(start, end))
        return self._count_cache[key]

    def preview(
        self, start: dt.date, weeks: int = DEFAULT_PREVIEW_WEEKS
    ) -> tuple[DayPresence, ...]:
        """Vorschau für `weeks` volle Wochen ab `start` (Personen-Ansicht)."""
        ensure_range(_FIELD_WEEKS, weeks, PREVIEW_WEEKS_MIN, PREVIEW_WEEKS_MAX)
        end = start + dt.timedelta(days=weeks * WEEKDAY_COUNT - 1)
        return tuple(self.days(start, end))

    def week_preview(
        self, today: dt.date, weeks: int = DEFAULT_PREVIEW_WEEKS
    ) -> tuple[DayPresence, ...]:
        """Vorschau für `weeks` volle Wochen, beginnend am Montag der Woche von `today`."""
        return self.preview(today - dt.timedelta(days=today.weekday()), weeks)
