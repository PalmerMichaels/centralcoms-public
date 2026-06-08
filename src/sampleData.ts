import type { SampleDataset } from "./types.js";

export const sampleDataset: SampleDataset = {
  properties: [
    {
      id: "prop-rivergate",
      name: "Rivergate Apartments",
      city: "Sacramento",
      state: "CA",
      serviceArea: "sacramento-midtown",
      managerName: "Maya Chen"
    },
    {
      id: "prop-canyon-view",
      name: "Canyon View Flats",
      city: "Reno",
      state: "NV",
      serviceArea: "reno-west",
      managerName: "Jordan Ellis"
    }
  ],
  tenants: [
    {
      id: "tenant-1001",
      displayName: "Avery Morgan",
      propertyId: "prop-rivergate",
      unit: "2B",
      preferredChannel: "portal"
    },
    {
      id: "tenant-1002",
      displayName: "Sam Rivera",
      propertyId: "prop-rivergate",
      unit: "4A",
      preferredChannel: "email"
    },
    {
      id: "tenant-2001",
      displayName: "Taylor Kim",
      propertyId: "prop-canyon-view",
      unit: "11C",
      preferredChannel: "portal"
    }
  ],
  vendors: [
    {
      id: "vendor-pipewise",
      name: "Pipewise Maintenance Co.",
      trades: ["plumbing"],
      serviceAreas: ["sacramento-midtown"],
      availability: "open",
      averageResponseHours: 4,
      rating: 4.8,
      mockOnly: true
    },
    {
      id: "vendor-brightline",
      name: "Brightline Electrical Services",
      trades: ["electrical"],
      serviceAreas: ["sacramento-midtown", "reno-west"],
      availability: "limited",
      averageResponseHours: 6,
      rating: 4.7,
      mockOnly: true
    },
    {
      id: "vendor-comfort-loop",
      name: "Comfort Loop HVAC",
      trades: ["hvac"],
      serviceAreas: ["reno-west"],
      availability: "open",
      averageResponseHours: 5,
      rating: 4.5,
      mockOnly: true
    },
    {
      id: "vendor-homefix",
      name: "HomeFix General Repairs",
      trades: ["appliance", "locksmith", "general"],
      serviceAreas: ["sacramento-midtown", "reno-west"],
      availability: "open",
      averageResponseHours: 8,
      rating: 4.4,
      mockOnly: true
    }
  ],
  requests: [
    {
      id: "req-1001",
      tenantId: "tenant-1001",
      propertyId: "prop-rivergate",
      receivedAt: "2026-04-18T16:42:00.000Z",
      channel: "portal",
      subject: "Water is coming from the bathroom ceiling",
      body: "There is active dripping from the ceiling near the bathroom fan and the floor is getting wet. It looks like a leak from the unit above."
    },
    {
      id: "req-1002",
      tenantId: "tenant-1002",
      propertyId: "prop-rivergate",
      receivedAt: "2026-04-19T09:15:00.000Z",
      channel: "email",
      subject: "Dishwasher will not drain",
      body: "The dishwasher runs but leaves standing water in the bottom. I tried clearing the food trap but it still will not drain."
    },
    {
      id: "req-2001",
      tenantId: "tenant-2001",
      propertyId: "prop-canyon-view",
      receivedAt: "2026-04-20T06:30:00.000Z",
      channel: "portal",
      subject: "No heat this morning",
      body: "The thermostat says heat is on, but the apartment is cold and the vents are blowing room-temperature air."
    }
  ]
};
