import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

export type ListingStatus = "Active" | "Pending" | "Rejected";

export type VehicleListing = {
  id: number;
  name: string;
  make: string;
  model: string;
  year: number;
  price: number;
  location: string;
  category: string;
  mileage: number;
  image: string;
  images: string[];
  status: ListingStatus;
  date: string;
  condition: string;
  fuel: string;
  transmission: string;
  engineCapacity: number;
  description: string;
};

export type VehicleListingInput = Omit<
  VehicleListing,
  "id" | "date" | "status"
>;

type ListingsContextType = {
  listings: VehicleListing[];
  addListing: (listing: VehicleListingInput) => VehicleListing;
  updateListing: (id: number, updates: Partial<VehicleListingInput>) => void;
  deleteListing: (id: number) => void;
  getListingById: (id: number) => VehicleListing | undefined;
};

const STORAGE_KEY = "carz_vehicle_listings";

const initialListings: VehicleListing[] = [
  {
    id: 1,
    name: "Toyota Harrier",
    make: "Toyota",
    model: "Harrier",
    year: 2021,
    price: 4200000,
    location: "Nairobi",
    category: "SUV",
    mileage: 35000,
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=900",
    images: [
      "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=900",
    ],
    status: "Active",
    date: "10 Dec 2026",
    condition: "Foreign Used",
    fuel: "Petrol",
    transmission: "Automatic",
    engineCapacity: 2000,
    description:
      "A well-maintained Toyota Harrier with a comfortable interior and excellent performance.",
  },
  {
    id: 2,
    name: "BMW 320i M Sport",
    make: "BMW",
    model: "320i M Sport",
    year: 2022,
    price: 5500000,
    location: "Kiambu",
    category: "Sedan",
    mileage: 24000,
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900",
    images: ["https://images.unsplash.com/photo-1555215695-3004980ad54e?w=900"],
    status: "Pending",
    date: "09 Dec 2026",
    condition: "Foreign Used",
    fuel: "Petrol",
    transmission: "Automatic",
    engineCapacity: 2000,
    description:
      "A stylish BMW 320i M Sport offering premium comfort and impressive performance.",
  },
  {
    id: 3,
    name: "Mazda CX-5",
    make: "Mazda",
    model: "CX-5",
    year: 2020,
    price: 3100000,
    location: "Nakuru",
    category: "SUV",
    mileage: 48000,
    image: "https://images.unsplash.com/photo-1519583272095-6433daf26b6e?w=900",
    images: [
      "https://images.unsplash.com/photo-1519583272095-6433daf26b6e?w=900",
    ],
    status: "Active",
    date: "07 Dec 2026",
    condition: "Locally Used",
    fuel: "Petrol",
    transmission: "Automatic",
    engineCapacity: 2500,
    description:
      "A practical and reliable Mazda CX-5 with a spacious cabin and smooth handling.",
  },
  {
    id: 4,
    name: "Volkswagen Golf GTI",
    make: "Volkswagen",
    model: "Golf GTI",
    year: 2019,
    price: 2800000,
    location: "Mombasa",
    category: "Hatchback",
    mileage: 51000,
    image: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=900",
    images: ["https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?w=900"],
    status: "Rejected",
    date: "05 Dec 2026",
    condition: "Foreign Used",
    fuel: "Petrol",
    transmission: "Automatic",
    engineCapacity: 2000,
    description:
      "A sporty Volkswagen Golf GTI with excellent handling and modern styling.",
  },
];

function loadInitialListings(): VehicleListing[] {
  if (typeof window === "undefined") {
    return initialListings;
  }

  try {
    const storedListings = localStorage.getItem(STORAGE_KEY);

    if (storedListings) {
      const parsedListings: unknown = JSON.parse(storedListings);

      if (Array.isArray(parsedListings)) {
        return parsedListings as VehicleListing[];
      }
    }
  } catch (error) {
    console.error("Could not load CaRz listings:", error);
  }

  return initialListings;
}

const ListingsContext = createContext<ListingsContextType | undefined>(
  undefined,
);

export function ListingsProvider({ children }: { children: ReactNode }) {
  const [listings, setListings] =
    useState<VehicleListing[]>(loadInitialListings);

  // Persist listing changes in the browser.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    } catch (error) {
      console.error("Could not save CaRz listings:", error);
    }
  }, [listings]);

  // Add a new vehicle listing.
  const addListing = useCallback((listing: VehicleListingInput) => {
    const newListing: VehicleListing = {
      ...listing,
      id: Date.now(),
      name: `${listing.make} ${listing.model}`.trim(),
      image: listing.images[0] || listing.image,
      images: listing.images,
      status: "Pending",
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    setListings((previous) => [newListing, ...previous]);

    return newListing;
  }, []);

  // Update an existing vehicle listing.
  const updateListing = useCallback(
    (id: number, updates: Partial<VehicleListingInput>) => {
      setListings((previous) =>
        previous.map((listing) => {
          if (listing.id !== id) return listing;

          const updatedListing = {
            ...listing,
            ...updates,
          };

          return {
            ...updatedListing,
            name: `${updatedListing.make} ${updatedListing.model}`.trim(),
            image: updatedListing.images?.[0] || updatedListing.image,
          };
        }),
      );
    },
    [],
  );

  // Delete a vehicle listing.
  const deleteListing = useCallback((id: number) => {
    setListings((previous) => previous.filter((listing) => listing.id !== id));
  }, []);

  // Find a vehicle using its listing ID.
  const getListingById = useCallback(
    (id: number) => listings.find((listing) => listing.id === id),
    [listings],
  );

  const value = useMemo(
    () => ({
      listings,
      addListing,
      updateListing,
      deleteListing,
      getListingById,
    }),
    [listings, addListing, updateListing, deleteListing, getListingById],
  );

  return (
    <ListingsContext.Provider value={value}>
      {children}
    </ListingsContext.Provider>
  );
}

// Custom hook for accessing listing functionality.
export function useListings() {
  const context = useContext(ListingsContext);

  if (!context) {
    throw new Error("useListings must be used inside a ListingsProvider.");
  }

  return context;
}
