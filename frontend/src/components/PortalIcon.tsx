import {
  ShieldAlert,
  Ambulance,
  Flame,
  Construction,
  Trash2,
  Waves,
  Droplets,
  Zap,
  Trees,
} from "lucide-react";
import { PortalConfig } from "@/lib/portals";

export function PortalIcon({
  name,
  className = "w-5 h-5",
}: {
  name: PortalConfig["iconName"];
  className?: string;
}) {
  switch (name) {
    case "ShieldAlert":
      return <ShieldAlert className={className} />;
    case "Ambulance":
      return <Ambulance className={className} />;
    case "Flame":
      return <Flame className={className} />;
    case "Construction":
      return <Construction className={className} />;
    case "Trash2":
      return <Trash2 className={className} />;
    case "Waves":
      return <Waves className={className} />;
    case "Droplets":
      return <Droplets className={className} />;
    case "Zap":
      return <Zap className={className} />;
    case "Trees":
      return <Trees className={className} />;
  }
}
