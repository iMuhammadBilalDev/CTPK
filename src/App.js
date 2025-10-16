import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AccountSelection from "./components/Pages/AccountSelet";
import Ind from "./components/Pages/Ind";
import DealershipForm from "./components/Pages/Dealershipform";
import CompanyForm from "./components/Pages/Company";
import LoginForm from "./components/Pages/Login";
import Home from "./components/Home";
import SearchAds from "./components/SearchAdds";
import Workshops from "./components/CarTraderPkService/Workshop";
import WorkshopDetails from "./components/CarTraderPkService/WorkshopDetail";
import UnderDevelopment from "./components/CarTraderPkService/UnderDevelop";
import FeaturedCar from "./components/SeeMore/FeatureCar";
import EventCard from "./components/CarTraderPkService/EventScreen";
import CarFinancing from "./components/CarTraderPkService/CarFinacing";
import EventDetails from "./components/Browse/EventDetails";
import Autostore from "./components/Bottom/AutoStore";
import CreateAd from "./components/Pages/CreateAdd.js/CreateYourAdd";
import LocationSelect from "./components/Pages/CreateAdd.js/Locations";
import BikeCreateInventory from "./components/Bottom/BikeCreateInventory";
import BrandNewCar from "./components/SeeMore/BrandNewCar";
import CarDetailsPage from "./components/Pages/CarDetails/Page";
import Notifications from "./components/Navbar/Notifications";
import ChooseFilter from "./components/FeaturedCar/ChooseFilter";
import OTPVerification from "./components/Pages/Otp";
import ProfileHome from "./components/Profile/ProfileHome";
import PreBookings from "./components/Profile/PreBooking";
import MyFinancing from "./components/Profile/MyFinancing";
import ForgotScreen from "./components/Pages/reset/ForgotPassword";
import ResetScreen from "./components/Pages/reset/PasswordReset";
import UpdateProfileScreen from "./components/Profile/profile-setting/UpdateProfile";
import UpdateProfilePassword from "./components/Profile/profile-setting/UpdateProfilePassword";
import SignupGoogle from "./components/googleauth/SignupGoogle";
import ChoosePlan from "./components/FeaturedCar/ChoosePlan";
import CarBookingInstallment from "./components/FeaturedCar/car-booking-installment";
import EntityTypeSelection from "./components/FeaturedCar/prebooking-user-entity";
import BookingSuccess from "./components/FeaturedCar/BookingSuccess";
import ProtectedRoute from "./components/Protected/ProtectedRoute";
import PrebookingsFinance from "./components/FeaturedCar/PrebookingsFinance";
import AllWorkshops from "./components/CarTraderPkService/workshop/AllWorkShop";
import NearbyWorkshops from "./components/CarTraderPkService/workshop/NearbyWorkshops";
import AllWorkshopServices from "./components/CarTraderPkService/workshop/AllWorkshopServices";
import AllAutoStores from "./components/Bottom/autostore/AllAutoStores";
import ChooseFinancingPlan from "./components/Pages/CarDetails/financingPlan/ChooseFinancingPlan";

import AllInventories from "./components/Bottom/autostore/AllInventories";
import AdPreview from "./components/Pages/CreateAdd.js/AddPreview";
import Feed from "./components/Bottom/feed/Feed";
import CreatePost from "./components/Bottom/feed/CreatePost";
import YourPost from "./components/Bottom/feed/YourPost";
import ExternalCarFinancing from "./components/CarTraderPkService/CarFinancing/ExternalCarFinancing";
import SuccessScreen from "./components/Pages/CreateAdd.js/SuccessScreen";
import PhotoViewer from "./components/Pages/CarDetails/PhotoViewer";
import CarBooking from "./components/SeeMore/CarBooking";
import ConfirmBooking from "./components/SeeMore/ConfirmBooking";
import OwnerAutostore from "./components/Bottom/autostore/OwnerAutostore";
import AutostoreDetails from "./components/Bottom/autostore/AutostoreDetails";
import CreateAutostore from "./components/Bottom/autostore/CreateAutostore";
import ReviewsScreen from "./components/Bottom/autostore/ReviewsScreen";
import CreateInventory from "./components/Bottom/autostore/CreateInventory";
import YourWorkshops from "./components/CarTraderPkService/workshop/YourWorkShop";
import CreateWorkshop from "./components/CarTraderPkService/workshop/CreateWorkShop";
import YourAds from "./components/youradds/YourAdds";
import { HelmetProvider } from "react-helmet-async";

function App() {
  return (
    <HelmetProvider>
    <Router>
      <div className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/signup" element={<AccountSelection />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/individual" element={<Ind />} />
          <Route path="/dealership" element={<DealershipForm />} />
          <Route path="/company" element={<CompanyForm />} />
          <Route path="/forgot" element={<ForgotScreen />} />
          <Route path="/resetpassword" element={<ResetScreen />} />

          {/* googleAuth */}
          <Route path="/googlesignup" element={<SignupGoogle />} />

          <Route path="/searchadds" element={<SearchAds />} />
          <Route path="/your-ads" element={<YourAds/>} />
          
          <Route path="/workshop" element={<Workshops />} />
          <Route path="/workshopdetails/:slug" element={<WorkshopDetails />} />
          <Route path="/underdevelop" element={<UnderDevelopment />} />
          <Route path="/events" element={<EventCard />} />
          <Route path="/eventdetail/:slug" element={<EventDetails />} />
          <Route path="/choosefilter" element={<ChooseFilter />} />

          <Route path="/car-financing" element={<CarFinancing />} />
          <Route
            path="/external-car-financing"
            element={<ExternalCarFinancing />}
          />

          <Route path="/listing/:type" element={<FeaturedCar />} />
          <Route
            path="/brandnewcar"
            element={
              <ProtectedRoute>
                <BrandNewCar />
              </ProtectedRoute>
            }
          />
          <Route
            path="/choosePrebookingCars"
            element={
              <ProtectedRoute>
                <BrandNewCar />
              </ProtectedRoute>
            }
          />
          <Route path="/car-booking/:carId" element={<CarBooking />} />
          <Route
            path="/prebooking-phone-number/:carId"
            element={<ConfirmBooking />}
          />
          <Route
            path="/choose-plan/:carId/:carPriceId"
            element={
              <ProtectedRoute>
                <ChoosePlan />
              </ProtectedRoute>
            }
          />
          <Route
            path="/car-booking-installment/:carId/:carPriceId/:planId"
            element={<CarBookingInstallment />}
          />

          <Route
            path="/choose-prebooking-user-entity-type/:carId/:carPriceId/:planId"
            element={<EntityTypeSelection />}
          />
          <Route
            path="/choose-prebooking-user-entity-type/:carId/:amount/:downPayment/:tenure/:type"
            element={<EntityTypeSelection />}
          />
          <Route
            path="/pre-booking-success/:bookingId"
            element={<BookingSuccess />}
          />
          <Route path="/adSuccess" element={<BookingSuccess />} />

          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />

          <Route path="/autostore" element={<Autostore />} />
          <Route
            path="/cardetails/:slug"
            element={
              <ProtectedRoute>
                <CarDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/otp" element={<OTPVerification />} />

          {/* Feed */}

          <Route path="/feed" element={ <ProtectedRoute><Feed /></ProtectedRoute>} />
          <Route path="/create-post" element={ <ProtectedRoute><CreatePost /></ProtectedRoute>} />
          <Route path="/your-post" element={ <ProtectedRoute><YourPost /></ProtectedRoute>} />

          {/* Profile */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfileHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/prebooking"
            element={
              <ProtectedRoute>
                <PreBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/myfinancing"
            element={
              <ProtectedRoute>
                <MyFinancing />
              </ProtectedRoute>
            }
          />
          <Route
            path="/updateprofile"
            element={
              <ProtectedRoute>
                <UpdateProfileScreen />
              </ProtectedRoute>
            }
          />
          <Route
            path="/updateprofilepassword"
            element={
              <ProtectedRoute>
                <UpdateProfilePassword />
              </ProtectedRoute>
            }
          />

          {/* Create Add */}
          <Route
            path="/createcaradd"
            element={
              <ProtectedRoute>
                <CreateAd />
              </ProtectedRoute>
            }
          />

          <Route
            path="/add-preview"
            element={
              <ProtectedRoute>
                <AdPreview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/success"
            element={
              <ProtectedRoute>
                <SuccessScreen />
              </ProtectedRoute>
            }
          />

          <Route
            path="/createbikeadd"
            element={
              <ProtectedRoute>
                <BikeCreateInventory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/internal-case-detail/:bookingId"
            element={
              <ProtectedRoute>
                <PrebookingsFinance />
              </ProtectedRoute>
            }
          />

          <Route
            path="/prebooking-detail-installment-screen/:bookingId"
            element={
              <ProtectedRoute>
                <PrebookingsFinance />
              </ProtectedRoute>
            }
          />

          <Route path="/location" element={ <ProtectedRoute><LocationSelect /></ProtectedRoute>} />
          <Route path="/all-workshops" element={ <ProtectedRoute><AllWorkshops /></ProtectedRoute>} />
          <Route path="/nearby-workshops" element={ <ProtectedRoute><NearbyWorkshops /></ProtectedRoute>} />
          <Route path="/your-workshops" element={ <ProtectedRoute><YourWorkshops /></ProtectedRoute>} />
          <Route path="/create-workshop" element={ <ProtectedRoute><CreateWorkshop /></ProtectedRoute>} />
          
          <Route
            path="/allWorkshopServices"
            element={<AllWorkshopServices />}
          />
          {/* autostores */}
          <Route path="/all-autostores" element={<AllAutoStores />} />
          <Route path="/all-inventories" element={<AllInventories />} />
          <Route path="/owner-autostore" element={<ProtectedRoute><OwnerAutostore /></ProtectedRoute>} />
          <Route path="/create-autostore" element={<ProtectedRoute><CreateAutostore /></ProtectedRoute>} />
          <Route path="/show-reviews" element={<ReviewsScreen />} />
          <Route path="/create-inventory" element={<ProtectedRoute><CreateInventory /></ProtectedRoute>} />

          <Route path="/autostore-details/:slugUrl" element={<AutostoreDetails />} />

          <Route
            path="/choose-financing-plan/:principalAmount/FinInternal"
            element={<ProtectedRoute><ChooseFinancingPlan /></ProtectedRoute>}
          />

          <Route
            path="/choose-financing-plan/:principalAmount/:extraParam/:type"
            element={<ProtectedRoute><ChooseFinancingPlan /></ProtectedRoute>}
          />

          <Route path="/photo-viewer" element={<PhotoViewer />} />
        </Routes>
      </div>
    </Router>
    </HelmetProvider>
  );
}

export default App;
