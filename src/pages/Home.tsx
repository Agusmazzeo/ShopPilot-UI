import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to ShopPilot
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Build your e-commerce store in minutes
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            to="/login"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Get Started
          </Link>
          <Link
            to="/dashboard"
            className="bg-gray-200 hover:bg-gray-300 text-gray-900 px-6 py-3 rounded-lg font-medium"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
