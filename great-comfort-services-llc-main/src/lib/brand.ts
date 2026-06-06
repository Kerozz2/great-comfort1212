export const brand = {
  name: "GREAT COMFORT SERVICES LLC",
  shortName: "GREAT COMFORT",
  tagline: "Private Passenger Transport",
  phoneLabel: "24/7 service",
  serviceAreas: ["Dallas", "Fort Worth", "Plano", "Frisco", "Irving", "Arlington"],
};

export const vehicles = {
  sedan: {
    label: "Sedan",
    capacity: 4,
    basePriceCents: 9000,
    priceRange: "$$",
    imagePath: "/SEDAN (copy 1).png",
  },
  suv: {
    label: "SUV",
    capacity: 7,
    basePriceCents: 12500,
    priceRange: "$$$",
    imagePath: "/SUV (copy 1).png",
  },
  van: {
    label: "Van",
    capacity: 10,
    basePriceCents: 16000,
    priceRange: "$$$",
    imagePath: "/VAN (copy 1).png",
  },
} as const;

export type VehicleType = keyof typeof vehicles;
