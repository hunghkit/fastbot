import React from 'react';
import {ViewStyle, TextStyle} from 'react-native';
import {scaleH} from '../../utils/dimensions';
import {COLORS} from '../../constants/theme';

// Import commonly used icons
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Plus,
  Minus,
  X,
  Check,
  Search,
  Settings,
  User,
  Home,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
  PieChart,
  Activity,
  Bell,
  Mail,
  Phone,
  Calendar,
  Clock,
  Star,
  Heart,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Key,
  Shield,
  AlertCircle,
  AlertTriangle,
  Info,
  HelpCircle,
  CheckCircle,
  XCircle,
  Play,
  Pause,
  RefreshCw,
  Download,
  Upload,
  Share,
  Copy,
  Edit,
  Trash2,
  Save,
  Filter,
  MoreHorizontal,
  MoreVertical,
  Menu,
  Maximize,
  Minimize,
  ExternalLink,
  Link,
  Image,
  File,
  Folder,
  Database,
  Server,
  Wifi,
  WifiOff,
  Battery,
  BatteryLow,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Cloud,
  CloudRain,
  Zap,
  Target,
  Award,
  Gift,
  ShoppingCart,
  CreditCard,
  Wallet,
  Banknote,
  Coins,
  Bitcoin,
  Ethereum,
  type LucideIcon,
} from 'lucide-react-native';

// Define icon names type
export type IconName =
  | 'arrow-left'
  | 'arrow-right'
  | 'arrow-up'
  | 'arrow-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-up'
  | 'chevron-down'
  | 'plus'
  | 'minus'
  | 'x'
  | 'check'
  | 'search'
  | 'settings'
  | 'user'
  | 'home'
  | 'trending-up'
  | 'trending-down'
  | 'dollar-sign'
  | 'bar-chart-3'
  | 'bar-chart-2'
  | 'bar-chart'
  | 'pie-chart'
  | 'activity'
  | 'bell'
  | 'mail'
  | 'phone'
  | 'calendar'
  | 'clock'
  | 'star'
  | 'heart'
  | 'eye'
  | 'eye-off'
  | 'lock'
  | 'unlock'
  | 'key'
  | 'shield'
  | 'alert-circle'
  | 'alert-triangle'
  | 'info'
  | 'help-circle'
  | 'check-circle'
  | 'x-circle'
  | 'play'
  | 'pause'
  | 'stop'
  | 'list'
  | 'refresh-cw'
  | 'download'
  | 'upload'
  | 'share'
  | 'copy'
  | 'edit'
  | 'trash-2'
  | 'save'
  | 'filter'
  | 'more-horizontal'
  | 'more-vertical'
  | 'menu'
  | 'close'
  | 'maximize'
  | 'minimize'
  | 'external-link'
  | 'link'
  | 'image'
  | 'file'
  | 'folder'
  | 'database'
  | 'server'
  | 'wifi'
  | 'wifi-off'
  | 'battery'
  | 'battery-low'
  | 'volume-2'
  | 'volume-x'
  | 'sun'
  | 'moon'
  | 'cloud'
  | 'cloud-rain'
  | 'zap'
  | 'target'
  | 'award'
  | 'gift'
  | 'shopping-cart'
  | 'credit-card'
  | 'wallet'
  | 'banknote'
  | 'coins'
  | 'bitcoin'
  | 'ethereum'
  | 'pencil'
  | 'pencil-off';

// Icon mapping
const iconMap: Record<IconName, LucideIcon> = {
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  'arrow-up': ArrowUp,
  'arrow-down': ArrowDown,
  'chevron-left': ChevronLeft,
  'chevron-right': ChevronRight,
  'chevron-up': ChevronUp,
  'chevron-down': ChevronDown,
  plus: Plus,
  minus: Minus,
  x: X,
  check: Check,
  search: Search,
  settings: Settings,
  user: User,
  home: Home,
  'trending-up': TrendingUp,
  'trending-down': TrendingDown,
  'dollar-sign': DollarSign,
  'bar-chart-3': BarChart3,
  'bar-chart-2': BarChart3,
  'bar-chart': BarChart3,
  'pie-chart': PieChart,
  activity: Activity,
  bell: Bell,
  mail: Mail,
  phone: Phone,
  calendar: Calendar,
  clock: Clock,
  star: Star,
  heart: Heart,
  eye: Eye,
  'eye-off': EyeOff,
  lock: Lock,
  unlock: Unlock,
  key: Key,
  shield: Shield,
  'alert-circle': AlertCircle,
  'alert-triangle': AlertTriangle,
  info: Info,
  'help-circle': HelpCircle,
  'check-circle': CheckCircle,
  'x-circle': XCircle,
  play: Play,
  pause: Pause,
  list: Menu, // Use Menu for list
  stop: X, // Use X icon for stop (square-like appearance)
  'refresh-cw': RefreshCw,
  download: Download,
  upload: Upload,
  share: Share,
  copy: Copy,
  edit: Edit,
  'trash-2': Trash2,
  save: Save,
  filter: Filter,
  'more-horizontal': MoreHorizontal,
  'more-vertical': MoreVertical,
  menu: Menu,
  close: X, // Use X for close
  maximize: Maximize,
  minimize: Minimize,
  'external-link': ExternalLink,
  link: Link,
  image: Image,
  file: File,
  folder: Folder,
  database: Database,
  server: Server,
  wifi: Wifi,
  'wifi-off': WifiOff,
  battery: Battery,
  'battery-low': BatteryLow,
  'volume-2': Volume2,
  'volume-x': VolumeX,
  sun: Sun,
  moon: Moon,
  cloud: Cloud,
  'cloud-rain': CloudRain,
  zap: Zap,
  target: Target,
  award: Award,
  gift: Gift,
  'shopping-cart': ShoppingCart,
  'credit-card': CreditCard,
  wallet: Wallet,
  banknote: Banknote,
  coins: Coins,
  bitcoin: Bitcoin,
  ethereum: Ethereum,
  pencil: Edit, // Use Edit for pencil
  'pencil-off': Edit, // Use Edit for pencil-off (same icon)
};

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: ViewStyle | TextStyle;
  strokeWidth?: number;
}

const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color = COLORS.text,
  style,
  strokeWidth = 2,
}) => {
  const IconComponent = iconMap[name];

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  return (
    <IconComponent
      size={size * scaleH}
      color={color}
      strokeWidth={strokeWidth}
      style={style}
    />
  );
};

export default Icon;
