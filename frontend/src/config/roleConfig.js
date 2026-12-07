export const roleConfig = {
  GUEST: {
    layout: "main",
    homePath: "/",
    navbar: {
      theme: {
        primary: "#1677D2",
        background: "#ffffffb6",
      },
      items: [
        { label: "Đặt vé xe", path: "/" },
        { label: "Hướng dẫn", path: "/guide" },
        { label: "Nhà xe", path: "/bus-companies" },
        { label: "Giới thiệu", path: "/about" },
      ],
      showLogin: true,
      showTicketLookup: true,
    },
    footer: {
      visible: true,
      variant: "public",
    },
  },

  CUSTOMER: {
    layout: "main",
    homePath: "/",
    navbar: {
      theme: {
        primary: "#e26d19",
        background: "#5f73a5",
      },
      items: [
        { label: "Đặt vé xe", path: "/" },
        { label: "Hướng dẫn", path: "/guide" },
        { label: "Giới thiệu", path: "/about" },
        { label: "Nhà xe", path: "/bus-companies" },
        { label: "Vé của tôi", path: "/my-tickets" },
      ],
      showLogin: false,
      showTicketLookup: true,
    },
    footer: {
      visible: true,
      variant: "public",
    },
  },

  STAFF: {
    layout: "operations",
    homePath: "/operations/my-trips",
    navbar: {
      theme: {
        primary: "#16805D",
        background: "#FFFFFF",
      },
      items: [
        { label: "Chuyến được phân công", path: "/operations/my-trips" },
        { label: "Hành khách", path: "/operations/passengers" },
        { label: "Check-in", path: "/operations/check-in" },
      ],
      showLogin: false,
      showTicketLookup: false,
    },
    footer: {
      visible: false,
      variant: "none",
    },
  },

  DRIVER: {
    layout: "operations",
    homePath: "/operations/my-trips",
    navbar: {
      theme: {
        primary: "#16805D",
        background: "#FFFFFF",
      },
      items: [
        { label: "Chuyến được phân công", path: "/operations/my-trips" },
        { label: "Hành khách", path: "/operations/passengers" },
        { label: "Check-in", path: "/operations/check-in" },
      ],
      showLogin: false,
      showTicketLookup: false,
    },
    footer: {
      visible: false,
      variant: "none",
    },
  },

  CONDUCTOR: {
    layout: "operations",
    homePath: "/operations/my-trips",
    navbar: {
      theme: {
        primary: "#16805D",
        background: "#FFFFFF",
      },
      items: [
        { label: "Chuyến được phân công", path: "/operations/my-trips" },
        { label: "Hành khách", path: "/operations/passengers" },
        { label: "Check-in", path: "/operations/check-in" },
      ],
      showLogin: false,
      showTicketLookup: false,
    },
    footer: {
      visible: false,
      variant: "none",
    },
  },

  COMPANY_ADMIN: {
    layout: "operations",
    homePath: "/operations",
    navbar: {
      theme: {
        primary: "#16805D",
        background: "#df8a91",
      },
      items: [
        { label: "Tổng quan", path: "/operations" },
        { label: "Chuyến", path: "/operations/trips" },
        { label: "Xe", path: "/operations/vehicles" },
        { label: "Nhân sự", path: "/operations/staff" },
        { label: "Nhà xe", path: "/operations/BusCompanies" },
        { label: "Vé", path: "/operations/tickets" },
      ],
      showLogin: false,
      showTicketLookup: false,
    },
    footer: {
      visible: false,
      variant: "none",
    },
  },

  BUSCOMPANY: {
    layout: "operations",
    homePath: "/operations/tickets",
    navbar: {
      theme: {
        primary: "#16805D",
        background: "#FFFFFF",
      },
      items: [
        { label: "Chuyến xe", path: "/operations/trips" },
        { label: "Tuyến đường", path: "/operations/routes" },
        { label: "Xe", path: "/operations/vehicles" },
        { label: "Vé", path: "/operations/tickets" },
        { label: "Nhân viên", path: "/operations/staff" },
        { label: "Thống kê", path: "/operations/statistics" },
        { label: "Hồ sơ nhà xe", path: "/operations/profile" },
      ],
      showLogin: false,
      showTicketLookup: false,
    },
    footer: {
      visible: false,
      variant: "none",
    },
  },

  ADMIN: {
    layout: "admin",
    homePath: "/admin",
    navbar: {
      theme: {
        primary: "#DC3545",
        background: "#59a3d7",
      },
      items: [
        { label: "Tổng quan", path: "/admin" },
        { label: "Người dùng", path: "/admin/users" },
        { label: "Nhà xe", path: "/admin/companies" },
        { label: "Chuyến đi", path: "/admin/trips" },
        { label: "Phương tiện", path: "/admin/vehicles" },
        { label: "Vé", path: "/admin/tickets" },
      ],
      showLogin: false,
      showTicketLookup: false,
    },
    footer: {
      visible: false,
      variant: "none",
    },
  },
};
