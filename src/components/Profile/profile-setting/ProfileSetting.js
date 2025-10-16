import { useNavigate } from "react-router";
import Person2OutlinedIcon from '@mui/icons-material/Person2Outlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined';
export default function ProfileSettings() {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1); // This will go back to the previous page in history
    // OR use navigate('/profile') if you specifically want to go to the profile page
  };

  return (
    <div className="flex flex-col bg-whiteText min-h-screen">
      {/* Header */}
      <div className="flex items-center p-4  space-x-6">
        <span
          className="material-symbols-outlined text-blackColor text-[24px] cursor-pointer"
          onClick={handleGoBack}
        >
          arrow_back
        </span>

        <h1 className="text-[19px] text-blackColor font-semiBoldPlus">
          Profile Settings
        </h1>
      </div>

      {/* Settings Options */}
      <div className="p-4">
        <div className="space-y-2">
          {/* Update Profile Details */}
          <div className="flex items-center p-4 border  rounded-lg shadow-md"
            onClick={() => navigate('/updateprofile')}
          >
            <div className="rounded-full text-blackColor py-2 px-2 mr-4">
              <Person2OutlinedIcon size={24} />
            </div>
            <div className="flex-1">
              <h2 className="font-semiBoldPlus text-[15px] text-blackColor">
                Update Profile Details
              </h2>
              <p className="text-small font-lightPlus text-blackColor">
                Update Publicly Visible details of your profile like Username,
                Profile Picture etc.
              </p>
            </div>
          </div>

          {/* Update Password */}
          <div className="flex items-center p-4 border rounded-lg shadow-md"
            onClick={() => navigate('/updateprofilepassword')}

          >
            <div className="rounded-full text-blackColor p-2 mr-4">
              <KeyOutlinedIcon size={18} className="" />
            </div>
            <div className="flex-1">
              <h2 className="font-semiBoldPlus text-[15px] text-blackColor">Update Password</h2>
              <p className="text-small font-lightPlus text-blackColor">
                Update your account password.
              </p>
            </div>
          </div>

          {/* Update Business Details */}
          <div className="flex items-center p-4 border rounded-lg shadow-md">
            <div className="rounded-full text-blackColor  p-1 mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#1f1f1f"><path d="M168-144q-29.7 0-50.85-21.15Q96-186.3 96-216v-432q0-29.7 21.15-50.85Q138.3-720 168-720h120v-72.21Q288-822 309.15-843T360-864h240q29.7 0 50.85 21.15Q672-821.7 672-792v72h120q29.7 0 50.85 21.15Q864-677.7 864-648v432q0 29.7-21.15 50.85Q821.7-144 792-144H168Zm192-576h240v-72H360v72Zm432 348H600v84H360v-84H168v156h624v-156Zm-360 12h96v-96h-96v96Zm-264-84h192v-84h240v84h192v-204H168v204Zm312 38Z" /></svg>
            </div>
            <div className="flex-1">
              <h2 className="font-semiBoldPlus text-[15px] text-blackColor">
                Update Business Details
              </h2>
              <p className="text-small font-lightPlus text-blackColor">
                Update your business details like business Email, Address, Phone
                Numbers etc.
              </p>
            </div>
          </div>

          {/* Request For Account Deletion */}
          <div className="flex items-center p-4 border border-[##f44336] rounded-lg ">
            <div className="rounded-full p-2 mr-4">
              <DeleteForeverOutlinedIcon size={24} className="text-[#f44336]" />
            </div>
            <div className="flex-1">
              <h2 className="font-semiBoldPlus text-[15px] text-[#f44336]">
                Request For Account Deletion
              </h2>
              <p className="text-small font-lightPlus text-[#f77970]">
                Request for account deletion. This will delete all of your
                content from Car Trader Pk under 30 days.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
