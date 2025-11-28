// src/components/Footer.jsx

export default function Footer() {
  return (
    <footer className="bg-white shadow-inner py-4 mt-10">
      <div className="container mx-auto px-6 text-center text-sm text-gray-500">
        &copy; {new Date().getFullYear()} Pemerintah Kabupaten Muara Enim. All rights reserved.
      </div>
    </footer>
  );
}
