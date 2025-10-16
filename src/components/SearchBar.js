import { useState } from "react";
import { useNavigate } from "react-router";

const SearchBar = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const navigate = useNavigate();

    const handleSearchClick = () => {
        navigate("/searchadds");
    };
    return (
        <div className="px-2 py-4">
            <div className="relative ">
                <input
                    type="text"

                    placeholder="Search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onClick={handleSearchClick}
                    className="w-full py-2.5 px-2 pl-4 pr-4 font-lightPlus bg-[#f5f5f5] rounded-full focus:outline-none focus:ring-2 text-sm focus:ring-gray-900 text-black placeholder-black text-right border border-black"
                />

              
                <span class="material-symbols-outlined absolute left-5 top-1/2 transform -translate-y-1/2 text-blackColor text-[22px] font-lightPlus">
                    search
                </span>
            </div>

        </div>
    );
};

export default SearchBar;
