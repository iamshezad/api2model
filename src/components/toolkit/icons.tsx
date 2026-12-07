import {
  Binary,
  BookOpen,
  Braces,
  CaseSensitive,
  Clock,
  Code2,
  Database,
  Diff,
  Eraser,
  EthernetPort,
  FileType,
  Fingerprint,
  GitBranch,
  Globe,
  Hash,
  Image,
  KeyRound,
  Library,
  Link as LinkIcon,
  Network,
  Palette,
  Regex,
  Shield,
  Smartphone,
  Terminal,
  Text,
  Type,
  WholeWord,
  type LucideIcon,
} from "lucide-react";

export const TOOLKIT_ICONS: Record<string, LucideIcon> = {
  Binary,
  BookOpen,
  Braces,
  CaseSensitive,
  Clock,
  Code2,
  Database,
  Diff,
  Eraser,
  EthernetPort,
  FileType,
  Fingerprint,
  GitBranch,
  Globe,
  Hash,
  Image,
  KeyRound,
  Library,
  LinkIcon,
  Network,
  Palette,
  Regex,
  Shield,
  Smartphone,
  Terminal,
  Text,
  Type,
  WholeWord,
};

export function ToolkitIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = TOOLKIT_ICONS[name] ?? Braces;
  return <Icon className={className} aria-hidden />;
}
