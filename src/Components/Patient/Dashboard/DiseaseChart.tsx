import { DonutChart } from "@mantine/charts";
import { diseaseData } from "../../../Data/DashboardData";
import { countAllReasons } from "../../../Service/AppointmentService";
import { useEffect, useState } from "react";
import { convertReasonChartData } from "../../../Utility/OtherUtility";

const DiseaseChart = () => {
    const [data, setData] = useState<any[]>(diseaseData);

    useEffect(() => {
        countAllReasons()
            .then((res) => {
                console.log("Reason API Response:", res);

                const chartData = convertReasonChartData(res);

                console.log("Reason Chart Data:", chartData);

                setData(chartData);
            })
            .catch((err) => {
                console.error("Reason API Error:", err);
                setData([]);
            });
    }, []);

    return (
        <div className="p-3 border rounded-xl bg-green-50 shadow-xl flex flex-col gap-3">
            
            <div className="text-xl font-semibold">
                Reason Distribution 
            </div>

            <div className="flex justify-center">
                {data && data.length > 0 ? (
                    <DonutChart
                        thickness={25}
                        size={200}
                        paddingAngle={10}
                        withLabelsLine
                        labelsType="percent"
                        withLabels
                        data={data}
                        chartLabel="Reason"
                    />
                ) : (
                    <div className="h-[200px] flex items-center justify-center text-gray-500">
                        No reason data available
                    </div>
                )}
            </div>

        </div>
    );
};

export default DiseaseChart;