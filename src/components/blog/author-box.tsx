import Image from "next/image";
import { Card, CardBody } from "@/components/ui/card";
import { imageUrl } from "@/sanity/image";
import type { Post } from "@/types/blog";

export function AuthorBox({ author }: { author: Post["author"] }) {
  return (
    <Card className="mt-10">
      <CardBody className="flex gap-4">
        {author.image ? (
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-muted">
            <Image
              src={imageUrl(author.image, 128, 128)}
              alt={author.name}
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
        ) : null}
        <div>
          <p className="font-semibold">{author.name}</p>
          {author.role ? <p className="mt-1 text-sm text-primary">{author.role}</p> : null}
          {author.bio ? (
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{author.bio}</p>
          ) : null}
        </div>
      </CardBody>
    </Card>
  );
}
