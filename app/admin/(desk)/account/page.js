import AccountForm from "./AccountForm";

export default function Page() {
  return <AccountForm email={process.env.ADMIN_EMAIL || ""} />;
}
