import { connection } from "next/server";
import ContactForm from "../contact-form";

export default async function Contact() {
  await connection();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Contact OC Digital</h1>
      <ContactForm />
    </div>
  );
}