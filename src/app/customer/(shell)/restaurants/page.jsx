import CustomerRestaurantListingPage from "@/features/customer/CustomerRestaurantListingPage.jsx";

export const metadata = {
  title: "Restaurants",
  description:
    "Browse DineBook restaurants by cuisine and location, compare menus and book a table.",
  alternates: { canonical: "/customer/restaurants" },
};

export default function Page() {
  return <CustomerRestaurantListingPage />;
}
