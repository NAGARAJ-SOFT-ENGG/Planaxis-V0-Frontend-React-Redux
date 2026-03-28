import { upArrow } from "@assets";
import { downarrow } from "@assets";
export const StatCard = ({
  title,
  value,
  subtext,
  bgColor = "bg-pink-100",
  icon = null,
  trend,
}) => {
  return (
    <div
      className={`
        ${bgColor}
        rounded-lg p-2
        shadow-sm hover:shadow-md hover:scale-[1.02]
        transition-all duration-300 ease-in-out
        flex flex-col justify-between
        w-[230px] h-auto
        min-h-[100px]
        break-words
      `}
    >
      <p className="text-xs md:text-sm mt-3 font-medium text-gray-600 break-words">
        {title}
      </p>

<div className="flex items-center mb-3 justify-between w-full">
  <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 break-words">
    {value}
  </h2>

  {subtext && (
    <div
      className={`flex items-center  text-xs md:text-sm font-semibold ${
        trend === "down" ? "text-red-500" : "text-green-600"
      }`}
    >
      <span className="truncate">{subtext}</span>
      <span className="ml-1">{trend === "up" ? <img src={upArrow} alt="" className="w-6 h-6"/>: trend === "down" ? <img src={downarrow} alt="" className="w-6 h-6"/> : ""}</span>
    </div>
  )}
</div>
    </div>
  );
};
