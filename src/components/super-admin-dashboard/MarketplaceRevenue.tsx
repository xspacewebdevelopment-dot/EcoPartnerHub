import { MARKETPLACE_REVENUE } from "./data";
import { DashboardIcon } from "./Icons";

const MARKETPLACE_STYLES: Record<string, string> = {
  Amazon: "bg-amber-50 text-amber-600",
  Flipkart: "bg-blue-50 text-blue-600",
  Meesho: "bg-pink-50 text-pink-600",
  Shopify: "bg-emerald-50 text-emerald-600",
  Others: "bg-slate-100 text-slate-600",
};

export function MarketplaceRevenue() {
  return (
    <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm min-w-0">

      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="text-[14px] font-semibold text-slate-900">
          Marketplace Revenue
        </h2>

        <button
          type="button"
          className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 hover:text-emerald-700"
        >
          View Report

          <DashboardIcon
            name="arrowRight"
            className="w-3.5 h-3.5"
          />
        </button>
      </div>

      {/* Revenue Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[360px] text-left">

          <thead>
            <tr className="bg-slate-50 text-[10px] font-medium text-slate-500">
              <th className="px-3 py-3 rounded-l-lg">
                Marketplace
              </th>

              <th className="px-3 py-3 text-right">
                Orders
              </th>

              <th className="px-3 py-3 text-right">
                Revenue
              </th>

              <th className="px-3 py-3 text-right rounded-r-lg">
                Growth
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">

            {MARKETPLACE_REVENUE.map((item) => (
              <tr
                key={item.name}
                className="hover:bg-slate-50/70 transition-colors"
              >

                {/* Marketplace Name */}
                <td className="px-3 py-3.5">
                  <div className="flex items-center gap-2">

                    <div
                      className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-sm font-bold ${
                        MARKETPLACE_STYLES[item.name] ??
                        MARKETPLACE_STYLES.Others
                      }`}
                    >
                      {item.name.charAt(0)}
                    </div>

                    <span className="text-[12px] font-medium text-slate-800">
                      {item.name}
                    </span>

                  </div>
                </td>

                {/* Orders */}
                <td className="px-3 py-3.5 text-right text-[12px] text-slate-600">
                  {item.orders.toLocaleString("en-IN")}
                </td>

                {/* Revenue */}
                <td className="px-3 py-3.5 text-right text-[12px] font-semibold text-slate-900 whitespace-nowrap">
                  {item.revenue}
                </td>

                {/* Growth */}
                <td className="px-3 py-3.5 text-right">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 whitespace-nowrap">
                    <DashboardIcon
                      name="trendingUp"
                      className="w-3 h-3"
                    />

                    {item.growth}
                  </span>
                </td>

              </tr>
            ))}

          </tbody>
        </table>
      </div>
    </section>
  );
}
