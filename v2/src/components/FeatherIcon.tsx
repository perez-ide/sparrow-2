import React from 'react'
import { StyleProp, ViewStyle } from 'react-native'
import {
  Mail,
  ArrowRight,
  ArrowLeft,
  PieChart,
  Shield,
  Slash,
  Lock,
  UserCheck,
  CheckCircle2,
  EyeOff,
  Trash2,
  Check,
  Zap,
  TrendingUp,
  Bell,
  HelpCircle,
  Copy,
  Settings,
  CornerUpRight,
  Clipboard,
  Radio,
  ExternalLink,
  Eye,
  Play,
  Monitor,
  MessageCircle,
  X,
  Utensils,
  Smartphone,
  Laptop,
  MousePointer,
  ArrowDown,
  ChevronDown,
} from 'lucide-react-native'

export type IconName =
  | 'mail'
  | 'arrow-right'
  | 'arrow-left'
  | 'pie-chart'
  | 'shield'
  | 'slash'
  | 'lock'
  | 'user-check'
  | 'check-circle'
  | 'eye-off'
  | 'trash-2'
  | 'check'
  | 'zap'
  | 'trending-up'
  | 'bell'
  | 'help-circle'
  | 'copy'
  | 'settings'
  | 'corner-up-right'
  | 'clipboard'
  | 'radio'
  | 'external-link'
  | 'eye'
  | 'play'
  | 'monitor'
  | 'message-circle'
  | 'x'
  | 'utensils'
  | 'smartphone'
  | 'laptop'
  | 'mouse-pointer'
  | 'arrow-down'
  | 'chevron-down'

export type FeatherIconName = IconName

interface IconProps {
  name: IconName
  size?: number
  color?: string
  style?: StyleProp<ViewStyle>
}

/**
 * Lucide-backed icon component (DESIGN.md: Lucide icons at 1.75px stroke weight)
 */
export function Feather({ name, size = 20, color = '#17201A', style }: IconProps) {
  const props = { size, color, strokeWidth: 1.75, style }
  switch (name) {
    case 'mail':
      return <Mail {...props} />
    case 'arrow-right':
      return <ArrowRight {...props} />
    case 'arrow-left':
      return <ArrowLeft {...props} />
    case 'pie-chart':
      return <PieChart {...props} />
    case 'shield':
      return <Shield {...props} />
    case 'slash':
      return <Slash {...props} />
    case 'lock':
      return <Lock {...props} />
    case 'user-check':
      return <UserCheck {...props} />
    case 'check-circle':
      return <CheckCircle2 {...props} />
    case 'eye-off':
      return <EyeOff {...props} />
    case 'trash-2':
      return <Trash2 {...props} />
    case 'check':
      return <Check {...props} />
    case 'zap':
      return <Zap {...props} />
    case 'trending-up':
      return <TrendingUp {...props} />
    case 'bell':
      return <Bell {...props} />
    case 'help-circle':
      return <HelpCircle {...props} />
    case 'copy':
      return <Copy {...props} />
    case 'settings':
      return <Settings {...props} />
    case 'corner-up-right':
      return <CornerUpRight {...props} />
    case 'clipboard':
      return <Clipboard {...props} />
    case 'radio':
      return <Radio {...props} />
    case 'external-link':
      return <ExternalLink {...props} />
    case 'eye':
      return <Eye {...props} />
    case 'play':
      return <Play {...props} />
    case 'monitor':
      return <Monitor {...props} />
    case 'message-circle':
      return <MessageCircle {...props} />
    case 'x':
      return <X {...props} />
    case 'utensils':
      return <Utensils {...props} />
    case 'smartphone':
      return <Smartphone {...props} />
    case 'laptop':
      return <Laptop {...props} />
    case 'mouse-pointer':
      return <MousePointer {...props} />
    case 'arrow-down':
      return <ArrowDown {...props} />
    case 'chevron-down':
      return <ChevronDown {...props} />
    default:
      return <Check {...props} />
  }
}

export default Feather
