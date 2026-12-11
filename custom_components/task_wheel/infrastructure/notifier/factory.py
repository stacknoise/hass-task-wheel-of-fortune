"""`NotifierFactory`: wählt die Versandart nach Art des Ziels (Registry statt Verzweigung)."""

from collections.abc import Callable, Mapping
from types import MappingProxyType

from homeassistant.core import HomeAssistant

from ...domain.enums import NotifyTargetKind
from ...domain.errors import UnknownKindError
from .senders import EntitySender, NoSender, Sender, ServiceSender

type Builder = Callable[[HomeAssistant], Sender]

_FIELD_NOTIFY_TARGET = "notify_target"

SENDER_BUILDERS: Mapping[NotifyTargetKind, Builder] = MappingProxyType(
    {
        NotifyTargetKind.NOTIFY_ENTITY: EntitySender,
        NotifyTargetKind.NOTIFY_SERVICE: ServiceSender,
        NotifyTargetKind.NONE: lambda _hass: NoSender(),
    }
)


class NotifierFactory:
    """Erzeugt den `Sender` zu einer Art von Ziel."""

    def __init__(self, builders: Mapping[NotifyTargetKind, Builder] = SENDER_BUILDERS) -> None:
        """Übernimmt die Registry; Tests können eine eigene übergeben."""
        self._builders = builders

    def create(self, kind: NotifyTargetKind, hass: HomeAssistant) -> Sender:
        """Liefert den Sender zur Art.

        Raises:
            UnknownKindError: Die Art ist nicht registriert.
        """
        builder = self._builders.get(kind)
        if builder is None:
            raise UnknownKindError(_FIELD_NOTIFY_TARGET, kind)
        return builder(hass)
