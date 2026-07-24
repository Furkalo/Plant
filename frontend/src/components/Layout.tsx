import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Leaf, Home, Info } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();

  const navigation = [
    { name: "Головна", href: "/", icon: Home },
    { name: "Про проєкт", href: "/about", icon: Info },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="container">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Leaf className="h-8 w-8 text-primary-600" />
                <h1 className="text-xl font-bold text-gray-900">
                  Виявлення хвороб рослин
                </h1>
              </div>
            </div>

            <nav className="flex space-x-8">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;

                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`flex items-center space-x-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-primary-50 text-primary-600"
                        : "text-gray-700 hover:bg-gray-100 hover:text-primary-600"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 bg-white">
        <div className="container">
          <div className="py-8">
            <div className="flex items-center justify-center">
              <div className="flex items-center space-x-2">
                <Leaf className="h-5 w-5 text-primary-600" />
                <span className="text-sm text-gray-600">Зроблено з ❤️</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
