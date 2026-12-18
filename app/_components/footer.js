export default function Footer({ name }) {
  if (!name) return null;
  return (
    <footer className="w-4/5 mx-auto pb-10 text-xs text-gray-500">
      &copy; {new Date().getFullYear()} {name}
    </footer>
  );
}
