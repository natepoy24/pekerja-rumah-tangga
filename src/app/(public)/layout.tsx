import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import WebMCPProvider from "@/components/common/WebMCPProvider";
import { getCompanyIdentity } from "@/lib/settings";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const company = await getCompanyIdentity();

  return (
    <>
      <WebMCPProvider />
      <Navbar company={company} />
      <main className="flex-grow pt-20">
        {children}
      </main>
      <Footer company={company} />
    </>
  );
}
