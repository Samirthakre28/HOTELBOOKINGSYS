import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

export default function MainLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen bg-charcoal-50">
      <Navbar />
      {/* 
        The navbar is fixed, so we add a top padding to ensure page contents 
        are not hidden behind the header on page load.
      */}
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
}
