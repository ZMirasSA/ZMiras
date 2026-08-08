import {
  Sparkles, MapPin, Search, Code, Users, ShieldCheck, Share2,
  Star, Briefcase, TrendingUp, Award, Zap, Globe, Clock,
  CheckCircle2, Target, Layers, Rocket, Database, Server,
  PenTool, Layout, Smartphone, Mail, Phone, MapPinned,
  type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  Sparkles, MapPin, Search, Code, Users, ShieldCheck, Share2,
  Star, Briefcase, TrendingUp, Award, Zap, Globe, Clock,
  CheckCircle2, Target, Layers, Rocket, Database, Server,
  PenTool, Layout, Smartphone, Mail, Phone, MapPinned,
};

export function getIcon(name: string): LucideIcon {
  return iconMap[name] ?? Sparkles;
}
