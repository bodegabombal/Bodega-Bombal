
import React from 'react';
import { Wine } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, Sector } from 'recharts';

interface StatisticsViewProps {
  wines: Wine[];
}

const renderActiveShape = (props: any) => {
  const RADIAN = Math.PI / 180;
  const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? 'start' : 'end';

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill} className="font-serif text-lg">
        {payload.name}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
      <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="#333">{`${value} botellas`}</text>
      <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} dy={18} textAnchor={textAnchor} fill="#999">
        {`( ${(percent * 100).toFixed(2)}%)`}
      </text>
    </g>
  );
};


const StatisticsView: React.FC<StatisticsViewProps> = ({ wines }) => {
  const [activeIndex, setActiveIndex] = React.useState(0);

  const totalBottles = wines.reduce((sum, wine) => sum + wine.stockBottles, 0);
  const totalValue = wines.reduce((sum, wine) => sum + wine.stockBottles * wine.price, 0);
  const totalLiters = wines.reduce((sum, wine) => sum + (wine.stockBottles * wine.bottleVolumeML) / 1000, 0);
  const uniqueVarietals = [...new Set(wines.map(w => w.varietal))].length;
  
  const varietalData = wines.reduce((acc, wine) => {
    const existing = acc.find(item => item.name === wine.varietal);
    if (existing) {
      existing.botellas += wine.stockBottles;
    } else {
      acc.push({ name: wine.varietal, botellas: wine.stockBottles });
    }
    return acc;
  }, [] as { name: string; botellas: number }[]).sort((a,b) => b.botellas - a.botellas);

  const wineryData = wines.reduce((acc, wine) => {
    const existing = acc.find(item => item.name === wine.winery);
    if (existing) {
        existing.value += wine.stockBottles;
    } else {
        acc.push({ name: wine.winery, value: wine.stockBottles });
    }
    return acc;
  }, [] as { name: string; value: number }[]).sort((a,b) => b.value - a.value);

  const COLORS = ['#6B0F1A', '#A8201A', '#C69F65', '#2B0504', '#F3E9D2'];

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };
  
  if (wines.length === 0) {
      return (
          <div className="text-center p-8 bg-white rounded-lg shadow-md">
              <h2 className="text-2xl font-serif text-wine-dark">No hay datos para mostrar</h2>
              <p className="mt-2 text-gray-600">Añade algunos vinos a tu inventario para ver las estadísticas.</p>
          </div>
      );
  }

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg text-center">
          <h3 className="text-sm font-semibold text-gray-500 uppercase">Total de Botellas</h3>
          <p className="text-4xl font-bold font-serif text-wine-red mt-2">{totalBottles}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg text-center">
          <h3 className="text-sm font-semibold text-gray-500 uppercase">Valor del Inventario</h3>
          <p className="text-4xl font-bold font-serif text-wine-red mt-2">${totalValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
         <div className="bg-white p-6 rounded-xl shadow-lg text-center">
          <h3 className="text-sm font-semibold text-gray-500 uppercase">Volumen Total</h3>
          <p className="text-4xl font-bold font-serif text-wine-red mt-2">{totalLiters.toFixed(2)} L</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-lg text-center">
          <h3 className="text-sm font-semibold text-gray-500 uppercase">Variedades Únicas</h3>
          <p className="text-4xl font-bold font-serif text-wine-red mt-2">{uniqueVarietals}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-serif font-bold text-wine-dark mb-4">Botellas por Variedad</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={varietalData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip cursor={{fill: 'rgba(198, 159, 101, 0.1)'}} contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }} />
              <Legend />
              <Bar dataKey="botellas" fill="#6B0F1A" name="Número de Botellas" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-serif font-bold text-wine-dark mb-4">Distribución por Bodega</h3>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                activeIndex={activeIndex}
                activeShape={renderActiveShape}
                data={wineryData}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={110}
                fill="#A8201A"
                dataKey="value"
                onMouseEnter={onPieEnter}
              >
                {wineryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default StatisticsView;
