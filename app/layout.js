import './globals.css';
import Providers from '../components/Providers';
import Navbar from '../components/Navbar';

export const metadata = {
  title: 'AI Travel Planner',
  description: 'Generate a complete travel itinerary with AI',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main className="min-h-screen">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
