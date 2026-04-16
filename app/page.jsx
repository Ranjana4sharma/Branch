import { LandingPage } from "@/components/landing/LandingPage";

/** Home route — composition only; rendering lives in server + client islands under `LandingPage`. */
export default function Home() {
  return <LandingPage />;
}
