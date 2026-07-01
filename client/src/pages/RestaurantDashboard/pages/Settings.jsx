import React from "react";
import { PageHeader } from "../components.jsx";
import { MdSettings } from "react-icons/md";

const Settings = () => (
  <div className="p-6 max-w-2xl mx-auto">
    <PageHeader title="Settings" subtitle="Advanced configuration" />
    <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
      <MdSettings size={48} className="text-gray-300 mb-4" />
      <p className="text-gray-500 font-medium">Settings coming soon</p>
      <p className="text-sm text-gray-400 mt-1">
        Notification preferences, payment settings, and more will appear here.
      </p>
    </div>
  </div>
);

export default Settings;
