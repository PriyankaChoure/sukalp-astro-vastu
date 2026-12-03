import { routes } from "@/config";
import { ButtonLink } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold">Product not found</h1>
      <p className="mt-3 text-muted-foreground">
        The product you are looking for may have been removed or is unavailable.
      </p>
      <ButtonLink href={routes.shop} variant="outline" className="mt-6">
        Back to shop
      </ButtonLink>
    </div>
  );
}
