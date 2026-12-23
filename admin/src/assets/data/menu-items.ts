import { MenuItemType } from '@/types/menu'

export const MENU_ITEMS: MenuItemType[] = [
  // ENQUIRIES
  // {
  //   key: 'enquiries-section',
  //   label: 'ENQUIRIES',
  //   isTitle: true,
  // },
  // {
  //   key: 'enquiries',
  //   label: 'Enquiries',
  //   icon: 'solar:inbox-bold-duotone',
  //   url: '/enquiries',
  // },

  // HOME PAGE
  {
    key: 'home-page-section',
    label: 'HOME PAGE',
    isTitle: true,
  },
  {
    key: 'home-banner',
    label: 'Home Banner',
    icon: 'solar:gallery-wide-bold-duotone',
    url: '/home-banner',
  },
  {
    key: 'trusted-clients',
    label: 'Trusted Clients',
    icon: 'solar:users-group-rounded-bold-duotone',
    url: '/trustedClients',
  },
  {
    key: 'home-about',
    label: 'Home About',
    icon: 'solar:info-circle-bold-duotone',
    url: '/home-about',
  },
  {
    key: 'projects',
    label: 'Projects',
    icon: 'solar:folder-with-files-bold-duotone',
    url: '/projects',
  },

  // SERVICES & CONTENT
  {
    key: 'services-content-section',
    label: 'SERVICES & CONTENT',
    isTitle: true,
  },
  {
    key: 'services',
    label: 'Services',
    icon: 'solar:case-round-bold-duotone',
    url: '/services',
  },
  {
    key: 'blogs',
    label: 'Blogs & Insights',
    icon: 'solar:document-text-bold-duotone',
    url: '/blogs',
  },
  {
    key: 'faq',
    label: 'FAQs',
    icon: 'solar:question-circle-bold-duotone',
    url: '/faq',
  },

  // CONTACT & LEGAL
  // {
  //   key: 'contact-legal-section',
  //   label: 'CONTACT & LEGAL',
  //   isTitle: true,
  // },
  // {
  //   key: 'contact-us',
  //   label: 'Contact Us',
  //   icon: 'solar:phone-calling-bold-duotone',
  //   url: '/contact-us',
  // },
  // {
  //   key: 'policies-terms',
  //   label: 'Policies & Terms',
  //   icon: 'solar:shield-check-bold-duotone',
  //   url: '/P&T',
  // },

  // SETTINGS
  {
    key: 'general-settings-section',
    label: 'SETTINGS',
    isTitle: true,
  },
  {
    key: 'settings',
    label: 'General Settings',
    icon: 'solar:settings-bold-duotone',
    url: '/settings',
  },
  {
    key: 'user-settings',
    label: 'User Settings',
    icon: 'solar:user-circle-bold-duotone',
    url: '/user-settings',
  },
]
