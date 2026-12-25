import {
  DiscoverCircleIcon,
  Home01Icon,
  PlusSignSquareIcon,
  UserIcon,
} from "@hugeicons/core-free-icons"

export const NAV_ITEMS = [
  { to: "/", label: "Home", icon: Home01Icon, end: true },
  { to: "/explore", label: "Explore", icon: DiscoverCircleIcon, end: false },
  { to: "/create", label: "Buat", icon: PlusSignSquareIcon, end: false },
  { to: "/profile", label: "Profil", icon: UserIcon, end: false },
]
