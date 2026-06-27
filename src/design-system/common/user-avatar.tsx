import { Avatar, AvatarFallback, AvatarImage } from "@/design-system/ui/avatar";

interface UserAvatarProps {
  name: string;
  avatar?: string;
  className?: string;
}

export function UserAvatar({ name, avatar, className }: UserAvatarProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Avatar className={className}>
      {avatar && <AvatarImage src={avatar} alt={name} />}
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  );
}
