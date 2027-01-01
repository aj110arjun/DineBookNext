/** Restaurant details for /customer/restaurants/:restaurantId/:section? (one screen for every section). */
import CustomerRestaurantDetailsPage from "@/features/customer/CustomerRestaurantDetailsPage.jsx";

export default function Layout({ children }) {
  return (
    <>
      <CustomerRestaurantDetailsPage />
      {children}
    </>
  );
}
