import ResetForm from "./ResetForm";

export default function ResetPasswordPage({ searchParams }) {
  const token = typeof searchParams?.token === "string" ? searchParams.token : "";
  return <ResetForm token={token} />;
}
