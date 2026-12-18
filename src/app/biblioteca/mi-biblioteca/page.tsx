import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import MiBiblioteca from "./MiBiblioteca";
export const metadata = { title: "Mi biblioteca" };
export default function Page() {
  return (<><Nav /><main id="main"><MiBiblioteca /></main><Footer /></>);
}
