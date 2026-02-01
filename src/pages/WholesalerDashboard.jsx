import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import Navbar from '../components/Navbar';
import AISection from '../components/AIDashboard/AISection';
import ChatbotWidget from '../components/Chatbot/ChatbotWidget';

// Inline RetailerCard component
const RetailerCard = ({ retailer, onMessage }) => (
  <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm overflow-hidden">
    <div className="p-4">
      <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-100">{retailer.name}</h3>
      <p className="text-sm text-emerald-600 dark:text-emerald-200">State: {retailer.state}</p>
      <p className="text-sm text-emerald-600 dark:text-emerald-200">Location: {retailer.location}</p>
      <p className="text-sm text-emerald-600 dark:text-emerald-200">Status: {retailer.status}</p>
      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Last Message: {retailer.lastMessage}</p>
      <button onClick={onMessage} className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors">
        Message
      </button>
    </div>
  </div>
);

// Inline TransporterCard component
const TransporterCard = ({ transporter, onMessage }) => (
  <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm overflow-hidden">
    <div className="p-4">
      <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-100">{transporter.name}</h3>
      <p className="text-sm text-emerald-600 dark:text-emerald-200">ID: {transporter.uniqueId}</p>
      <p className="text-sm text-emerald-600 dark:text-emerald-200">Location: {transporter.currentLocation}</p>
      <p className="text-sm text-emerald-600 dark:text-emerald-200">Vehicle: {transporter.vehicle}</p>
      <p className="text-sm text-emerald-600 dark:text-emerald-200">Status: {transporter.status}</p>
      <button onClick={onMessage} className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors">
        Ask Location/Chat
      </button>
    </div>
  </div>
);

// Inline ChatModal component with responsive replies
const ChatModal = ({ entity, onClose }) => {
  const [messages, setMessages] = useState([
    { sender: 'system', text: `Chatting with ${entity.name}` },
    { sender: entity.name, text: entity.lastMessage || (entity.status === 'Pending' ? 'Awaiting your update.' : 'Hello, how can I assist?') }
  ]);
  const [newMessage, setNewMessage] = useState('');

  const sendMessage = () => {
    if (newMessage.trim()) {
      setMessages(prev => [...prev, { sender: 'You', text: newMessage }]);
      // Responsive reply based on entity type and context
      let response = '';
      if (entity.status === 'Pending') {
        response = entity.hasOwnProperty('uniqueId')
          ? 'I’ll check the location and get back to you shortly.'
          : 'I’ll follow up on your order and confirm soon.';
      } else if (entity.status === 'Order Received' || entity.status === 'Delivered') {
        response = entity.hasOwnProperty('uniqueId')
          ? 'Current location updated. ETA: ' + (entity.eta || 'TBD')
          : 'Thank you for the confirmation! Let me know if you need more.';
      } else {
        response = 'I’ll get in touch with the relevant team and update you.';
      }
      setTimeout(() => {
        setMessages(prev => [...prev, { sender: entity.name, text: response }]);
      }, 1000);
      setNewMessage('');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold text-emerald-700 dark:text-emerald-100 mb-4">Chat with {entity.name}</h3>
        <div className="h-64 overflow-y-auto mb-4 space-y-2">
          {messages.map((msg, i) => (
            <div key={i} className={`p-2 rounded-lg ${msg.sender === 'You' ? 'bg-emerald-100 text-emerald-800 ml-auto' : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'}`}>
              <span className="font-medium">{msg.sender}: </span>{msg.text}
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type message..."
            className="flex-1 p-2 border border-emerald-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <button onClick={sendMessage} className="px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700">Send</button>
        </div>
        <button onClick={onClose} className="mt-4 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">Close</button>
      </div>
    </motion.div>
  );
};

// Refined dummy data with realistic values
const dummyCropData = [
  { name: 'Wheat', states: 10, yield: 3.2, cost: 25000, production: 12000, distributed: 10000 },
  { name: 'Rice', states: 12, yield: 2.8, cost: 28000, production: 15000, distributed: 13000 },
  { name: 'Sugarcane', states: 8, yield: 70, cost: 30000, production: 8000, distributed: 7000 },
  { name: 'Cotton', states: 9, yield: 1.5, cost: 35000, production: 6000, distributed: 5000 },
  { name: 'Maize', states: 11, yield: 4.0, cost: 22000, production: 9000, distributed: 8000 },
  { name: 'Groundnut', states: 7, yield: 1.8, cost: 30000, production: 4000, distributed: 3500 },
  { name: 'Gram', states: 6, yield: 1.2, cost: 20000, production: 3000, distributed: 2500 },
  { name: 'Paddy', states: 14, yield: 3.0, cost: 27000, production: 11000, distributed: 9500 },
];

const stateYieldData = [
  { state: 'Punjab', yield: 4.5, laborCost: 25000, sales: 180000 },
  { state: 'Uttar Pradesh', yield: 3.8, laborCost: 22000, sales: 150000 },
  { state: 'Maharashtra', yield: 2.9, laborCost: 23000, sales: 120000 },
  { state: 'Tamil Nadu', yield: 2.6, laborCost: 24000, sales: 110000 },
  { state: 'Karnataka', yield: 3.2, laborCost: 26000, sales: 130000 },
  { state: 'Rajasthan', yield: 2.4, laborCost: 21000, sales: 100000 },
  { state: 'Gujarat', yield: 2.7, laborCost: 23000, sales: 115000 },
  { state: 'Madhya Pradesh', yield: 3.5, laborCost: 22500, sales: 140000 },
  { state: 'Bihar', yield: 3.0, laborCost: 20000, sales: 125000 },
  { state: 'Haryana', yield: 4.2, laborCost: 27000, sales: 170000 },
];

const dummyRetailers = [
  { id: 1, name: 'Fresh Mart', state: 'Maharashtra', location: 'Mumbai', status: 'Order Received', lastMessage: 'Confirmed delivery on 2025-10-07', contact: 'freshmart@email.com' },
  { id: 2, name: 'Green Basket', state: 'Uttar Pradesh', location: 'Lucknow', status: 'Pending', lastMessage: 'Awaiting shipment', contact: 'greenbasket@email.com' },
  { id: 3, name: 'Veggie Hub', state: 'Punjab', location: 'Amritsar', status: 'Order Received', lastMessage: 'Received wheat batch', contact: 'veggiehub@email.com' },
  { id: 4, name: 'Agri Store', state: 'Gujarat', location: 'Ahmedabad', status: 'Pending', lastMessage: 'Need ETA', contact: 'agristore@email.com' },
  { id: 5, name: 'Farm Fresh', state: 'Tamil Nadu', location: 'Chennai', status: 'Delivered', lastMessage: 'All items received', contact: 'farmfresh@email.com' },
];

const dummyTransporters = [
  { id: 1, name: 'Rajesh Kumar', uniqueId: 'TR001', currentLocation: 'En route to Mumbai', vehicle: 'Truck A123', status: 'Active', eta: '2025-10-10', contact: 'rajesh@trans.com' },
  { id: 2, name: 'Priya Singh', uniqueId: 'TR002', currentLocation: 'Delhi Depot', vehicle: 'Truck B456', status: 'Idle', eta: 'N/A', contact: 'priya@trans.com' },
  { id: 3, name: 'Amit Patel', uniqueId: 'TR003', currentLocation: 'Punjab Highway', vehicle: 'Truck C789', status: 'Active', eta: '2025-10-08', contact: 'amit@trans.com' },
  { id: 4, name: 'Sunita Devi', uniqueId: 'TR004', currentLocation: 'Gujarat', vehicle: 'Truck D012', status: 'Delayed', eta: '2025-10-12', contact: 'sunita@trans.com' },
];

const COLORS = ['#10B981', '#34D399', '#6EE7B7', '#059669', '#065F46', '#047857', '#34D399', '#4ADE80', '#A7F3D0', '#6B7280'];

const IndiaMap = () => {
  const distributionData = [
    { state: 'Maharashtra', intensity: 85, crops: 'Tomatoes, Grapes, Onions', status: 'High' },
    { state: 'Punjab', intensity: 92, crops: 'Wheat, Rice, Mustard', status: 'Optimal' },
    { state: 'Gujarat', intensity: 78, crops: 'Cotton, Groundnut', status: 'High' },
    { state: 'Uttar Pradesh', intensity: 88, crops: 'Sugarcane, Wheat', status: 'High' },
    { state: 'Karnataka', intensity: 65, crops: 'Coffee, Maize', status: 'Moderate' },
    { state: 'Tamil Nadu', intensity: 72, crops: 'Rice, Turmeric', status: 'Moderate' },
    { state: 'Rajasthan', intensity: 45, crops: 'Mustard, Pulses', status: 'Low' },
  ];

  return (
    <div className="space-y-6">
      <div className="relative p-6 bg-gradient-to-br from-emerald-50/50 to-white dark:from-emerald-900/10 dark:to-gray-800 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-emerald-800 dark:text-emerald-200 font-bold flex items-center gap-2">
            <span className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-lg">📍</span>
            State-wise Distribution Intensity
          </h4>
          <span className="px-3 py-1 bg-emerald-50 dark:bg-gray-700 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-full border border-emerald-100 dark:border-gray-600">
            Current Session: Oct 2025
          </span>
        </div>

        <div className="space-y-5">
          {distributionData.map((item) => (
            <motion.div
              key={item.state}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="group"
            >
              <div className="flex justify-between items-end mb-2">
                <div>
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-200 group-hover:text-emerald-600 transition-colors uppercase tracking-wider">{item.state}</span>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">{item.crops}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-emerald-700 dark:text-emerald-400">{item.intensity}%</span>
                  <p className={`text-[10px] font-bold ${item.status === 'Optimal' ? 'text-blue-500' : 'text-emerald-500'}`}>{item.status}</p>
                </div>
              </div>
              <div className="h-2.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden border border-gray-200 dark:border-gray-600">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${item.intensity}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className={`h-full rounded-full ${item.intensity > 80 ? 'bg-gradient-to-r from-emerald-400 to-emerald-600' :
                      item.intensity > 60 ? 'bg-gradient-to-r from-blue-400 to-emerald-500' :
                        'bg-gradient-to-r from-teal-400 to-blue-500'
                    } shadow-sm shadow-emerald-200/50`}
                />
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-emerald-100 dark:border-gray-700">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-emerald-100 dark:border-gray-700">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tight mb-1">Total Coverage</p>
              <p className="text-lg font-black text-emerald-600">14 States</p>
            </div>
            <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-emerald-100 dark:border-gray-700">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tight mb-1">Top Performer</p>
              <p className="text-lg font-black text-emerald-600">Punjab</p>
            </div>
            <div className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-emerald-100 dark:border-gray-700">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tight mb-1">Growth Forecast</p>
              <p className="text-lg font-black text-emerald-600">+12.4%</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-blue-50/50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-900/30 flex items-start gap-4">
        <span className="text-xl">📊</span>
        <div>
          <h5 className="text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-widest mb-1">Market Insight</h5>
          <p className="text-xs text-blue-800/80 dark:text-blue-400/80 leading-relaxed">
            Distribution intensity is highest in North India due to the upcoming harvest season. Logistics capacity in Maharashtra is currently at 85%.
          </p>
        </div>
      </div>
    </div>
  );
};


const WholesalerDashboard = ({ user, onLogout, theme, setTheme, onUpdateUser }) => {
  const [retailers, setRetailers] = useState(dummyRetailers);
  const [transporters, setTransporters] = useState(dummyTransporters);
  const [crops, setCrops] = useState(dummyCropData);
  const [filterState, setFilterState] = useState('All');
  const [search, setSearch] = useState('');
  const [activeNav, setActiveNav] = useState('Overview');
  const [selectedChat, setSelectedChat] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'New order from Fresh Mart', time: '2 hours ago' },
    { id: 2, message: 'Transporter TR001 updated location', time: '1 hour ago' },
    { id: 3, message: 'Pending confirmation from Green Basket', time: '30 min ago' }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTransporters(prev => prev.map(t => Math.random() > 0.8 ? { ...t, currentLocation: `Updated: ${t.currentLocation}` } : t));
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const filteredRetailers = useMemo(() =>
    retailers.filter(r => (filterState === 'All' || r.state === filterState) && (r.name.toLowerCase().includes(search.toLowerCase()) || r.location.toLowerCase().includes(search.toLowerCase())))
    , [retailers, filterState, search]);

  const filteredTransporters = useMemo(() =>
    transporters.filter(t => (t.name.toLowerCase().includes(search.toLowerCase()) || t.uniqueId.toLowerCase().includes(search.toLowerCase())))
    , [transporters, search]);

  const handleMessage = (entity) => {
    setSelectedChat(entity);
    setShowChat(true);
  };

  const closeChat = () => {
    setShowChat(false);
    setSelectedChat(null);
  };

  const monthlySalesData = [
    { month: 'Jan', target: 100000, actual: 120000 },
    { month: 'Feb', target: 110000, actual: 115000 },
    { month: 'Mar', target: 120000, actual: 130000 },
    { month: 'Apr', target: 130000, actual: 125000 },
    { month: 'May', target: 140000, actual: 145000 },
    { month: 'Jun', target: 150000, actual: 148000 },
    { month: 'Jul', target: 160000, actual: 155000 },
    { month: 'Aug', target: 170000, actual: 165000 },
    { month: 'Sep', target: 180000, actual: 175000 },
    { month: 'Oct', target: 190000, actual: 185000 },
  ];

  const weeklySalesData = Array.from({ length: 40 }, (_, i) => ({ week: i + 1, sales: Math.random() * 20000 + 10000 }));

  const topRetailers = retailers.sort((a, b) => (Math.random() > 0.5 ? 1 : -1)).slice(0, 3).map(r => ({ name: r.name, sales: Math.random() * 50000 + 10000 }));

  return (
    <div className="min-h-screen max-h-screen overflow-hidden bg-gradient-to-br from-[#F7F4EA] via-[#F0FDF4] to-[#EAF8EA] dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      <Navbar user={user} onLogout={onLogout} theme={theme} setTheme={setTheme} onUpdateUser={onUpdateUser} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-6 h-[calc(100vh-4rem)]">
        <motion.aside initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.4 }} className="hidden md:block w-64 bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-4 h-full sticky top-20 overflow-auto">
          <nav className="space-y-2">
            {['Overview', 'Crop Distribution', 'Retailers', 'Transporters', 'Analytics', 'Notifications', 'Market Insights'].map(item => (
              <button key={item} onClick={() => setActiveNav(item)} className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-200 ${activeNav === item ? 'bg-emerald-100 text-emerald-700 dark:bg-gray-700 dark:text-emerald-100' : 'hover:bg-emerald-50 dark:hover:bg-gray-700 text-gray-700 dark:text-emerald-100/80'}`}>
                {item}
              </button>
            ))}
          </nav>
          <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-lime-50 dark:from-gray-800 dark:to-gray-700 border border-emerald-100 dark:border-gray-700">
            <p className="text-sm text-emerald-800 dark:text-emerald-200">Pro Tip</p>
            <p className="text-xs text-emerald-700 mt-1 dark:text-emerald-300/80">Monitor transporter locations and market trends regularly.</p>
          </div>
          <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-lime-50 to-emerald-50 dark:from-gray-700 dark:to-gray-800 border border-lime-100 dark:border-gray-600">
            <p className="text-sm text-lime-800 dark:text-lime-200">Market Alert</p>
            <ul className="text-xs text-lime-700 mt-1 dark:text-lime-300/80 space-y-1">
              <li>Wheat: ₹25/kg (+2%)</li>
              <li>Rice: ₹40/kg (-1%)</li>
              <li>Cotton: ₹60/kg (+3%)</li>
            </ul>
          </div>
        </motion.aside>

        <div className="flex-1 h-full overflow-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6 px-0">
            <div>
              <h1 className="text-3xl font-extrabold bg-gradient-to-r from-emerald-700 to-lime-600 bg-clip-text text-transparent">Wholesaler Central, {user?.name?.split(' ')[0] || 'Manager'}</h1>
              <p className="text-emerald-700/80 dark:text-emerald-200/80 mt-1">Track distributions, manage retailers & transporters, analyze sales.</p>
            </div>
            <div className="flex items-stretch justify-end gap-3">
              <select value={filterState} onChange={(e) => setFilterState(e.target.value)} className="input-field bg-white/90 dark:bg-gray-800 dark:text-emerald-100 border-emerald-200 dark:border-gray-700 focus:ring-emerald-400 h-11 rounded-xl">
                {['All', ...new Set(retailers.map(r => r.state))].map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
              <div className="relative flex-1 max-w-sm">
                <input type="text" placeholder="Search retailers/transporters..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10 bg-white/90 dark:bg-gray-800 dark:text-emerald-100 border-emerald-200 dark:border-gray-700 focus:ring-emerald-400 h-11 rounded-xl" />
                <svg className="w-5 h-5 text-emerald-500 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z" /></svg>
              </div>
            </div>
          </div>

          <div className="px-0 sm:px-1 md:px-2 lg:px-0">
            {activeNav === 'Overview' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-6">
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-emerald-700 mb-4">Total Distributions</h3>
                  <p className="text-3xl font-bold text-emerald-600">12,500 MT</p>
                  <p className="text-sm text-emerald-500 mt-1">Across 14 states</p>
                </div>
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-emerald-700 mb-4">Active Transporters</h3>
                  <p className="text-3xl font-bold text-emerald-600">6</p>
                  <p className="text-sm text-emerald-500 mt-1">4 in transit, 2 idle</p>
                </div>
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-emerald-700 mb-4">Pending Orders</h3>
                  <p className="text-3xl font-bold text-amber-600">3</p>
                  <p className="text-sm text-amber-500 mt-1">Follow up needed</p>
                </div>
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-emerald-700 mb-4">Total Revenue</h3>
                  <p className="text-3xl font-bold text-emerald-600">₹3.2 Cr</p>
                  <p className="text-sm text-emerald-500 mt-1">+12% from last month</p>
                </div>
              </motion.div>
            )}

            {activeNav === 'Crop Distribution' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6 overflow-auto max-h-96">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Crop Cultivation Details</h3>
                    <table className="w-full text-sm text-emerald-700 table-auto">
                      <thead className="sticky top-0 bg-emerald-50 dark:bg-gray-700">
                        <tr><th className="p-2">Crop</th><th className="p-2">States</th><th className="p-2">Yield (Tons/Ha)</th><th className="p-2">Cost (₹/Ha)</th><th className="p-2">Production (Tons)</th><th className="p-2">Distributed (Tons)</th></tr>
                      </thead>
                      <tbody>
                        {dummyCropData.map(crop => (
                          <tr key={crop.name} className="border-t dark:border-gray-600">
                            <td className="p-2">{crop.name}</td>
                            <td className="p-2">{crop.states}</td>
                            <td className="p-2">{crop.yield.toFixed(1)}</td>
                            <td className="p-2">{crop.cost.toLocaleString()}</td>
                            <td className="p-2">{crop.production.toLocaleString()}</td>
                            <td className="p-2">{crop.distributed.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">India Crop Distribution Map</h3>
                    <IndiaMap />
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Yield & Sales by State</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={stateYieldData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="state" angle={-45} textAnchor="end" height={80} />
                        <YAxis yAxisId="left" orientation="left" stroke="#10B981" />
                        <YAxis yAxisId="right" orientation="right" stroke="#059669" />
                        <Tooltip />
                        <Legend />
                        <Bar yAxisId="left" dataKey="yield" fill="#10B981" name="Yield (Tons/Ha)" />
                        <Bar yAxisId="right" dataKey="sales" fill="#059669" name="Sales (₹)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Labor Cost & Yield</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <AreaChart data={stateYieldData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="state" angle={-45} textAnchor="end" height={80} />
                        <YAxis yAxisId="left" orientation="left" stroke="#82ca9d" />
                        <YAxis yAxisId="right" orientation="right" stroke="#8884d8" />
                        <Tooltip />
                        <Legend />
                        <Area yAxisId="left" type="monotone" dataKey="laborCost" stackId="1" stroke="#82ca9d" fill="#82ca9d" name="Labor Cost (₹/Ha)" />
                        <Area yAxisId="right" type="monotone" dataKey="yield" stackId="1" stroke="#8884d8" fill="#8884d8" name="Yield (Tons/Ha)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Cultivation Cost Breakdown</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={dummyCropData} dataKey="cost" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                          {dummyCropData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Production vs Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={dummyCropData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="production" fill="#10B981" name="Production (Tons)" />
                        <Bar dataKey="distributed" fill="#059669" name="Distributed (Tons)" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>
            )}

            {activeNav === 'Retailers' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
                <AnimatePresence>
                  {filteredRetailers.map((retailer, index) => (
                    <motion.div key={retailer.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.25, delay: index * 0.03 }}>
                      <RetailerCard retailer={retailer} onMessage={() => handleMessage(retailer)} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

            {activeNav === 'Transporters' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6">
                <AnimatePresence>
                  {filteredTransporters.map((transporter, index) => (
                    <motion.div key={transporter.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.25, delay: index * 0.03 }}>
                      <TransporterCard transporter={transporter} onMessage={() => handleMessage(transporter)} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}

            {activeNav === 'Analytics' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Monthly Target vs Actual Sales</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={monthlySalesData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="target" stroke="#8884d8" name="Target (₹)" />
                        <Line type="monotone" dataKey="actual" stroke="#82ca9d" name="Actual (₹)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Weekly Sales Trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={weeklySalesData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="week" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="sales" stroke="#10B981" fill="#10B981" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Top 3 Retailers by Sales</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={topRetailers}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="sales" fill="#059669" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-emerald-700 mb-4">Crop Sales Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie data={dummyCropData} dataKey="distributed" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
                          {dummyCropData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>
            )}

            {activeNav === 'Notifications' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-emerald-700 mb-4">Recent Notifications</h3>
                <ul className="space-y-4">
                  {notifications.map(notif => (
                    <li key={notif.id} className="p-4 bg-emerald-50 dark:bg-gray-700 rounded-xl">
                      <p className="text-sm text-emerald-700 dark:text-emerald-100">{notif.message}</p>
                      <p className="text-xs text-emerald-500 dark:text-emerald-300">{notif.time}</p>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {activeNav === 'Market Insights' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-emerald-700 mb-4">Current Market Prices (Oct 2025)</h3>
                  <table className="w-full text-sm text-emerald-700">
                    <thead><tr><th>Crop</th><th>Price (₹/kg)</th><th>Change</th></tr></thead>
                    <tbody>
                      {dummyCropData.slice(0, 5).map(crop => (
                        <tr key={crop.name}><td>{crop.name}</td><td>{(crop.cost / 1000).toFixed(2)}</td><td className={Math.random() > 0.5 ? 'text-green-500' : 'text-red-500'}>{Math.random() > 0.5 ? '+' : '-'}{Math.random().toFixed(2)}%</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="bg-white/80 dark:bg-gray-800/80 rounded-2xl border border-emerald-100 dark:border-gray-700 shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-emerald-700 mb-4">Price Trend Over Months</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={monthlySalesData.map(d => ({ month: d.month, price: Math.random() * 50 + 20 }))}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="price" stroke="#ff7300" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}

            <AISection user={{ ...user, role: 'Wholesaler' }} crops={crops} onRoleChange={() => { }} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showChat && <ChatModal entity={selectedChat} onClose={closeChat} />}
      </AnimatePresence>

      <ChatbotWidget user={{ ...user, role: 'Wholesaler' }} crops={crops} />
    </div>
  );
};

export default WholesalerDashboard;