/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Report } from './components/Report';
import { Chatbot } from './components/Chatbot';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'report' | 'chatbot'>('dashboard');

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'report' && <Report />}
      {activeTab === 'chatbot' && <Chatbot />}
    </Layout>
  );
}

