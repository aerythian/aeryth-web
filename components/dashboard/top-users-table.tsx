import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { RiskBadge } from "@/components/risk-badge";
import { users } from "@/lib/mock";
import { RiskLevel } from "@/lib/types";

export function TopUsersTable() {
  const topUsers = [...users]
    .sort((a, b) => b.totalPrompts - a.totalPrompts)
    .slice(0, 10);

  const getRiskLevel = (score: number): RiskLevel => {
    if (score >= 60) return "high";
    if (score >= 30) return "medium";
    return "low";
  };

  return (
    <Card className="elevated-card">
      <CardHeader className="space-y-1 pb-4">
        <h3 className="text-lg font-semibold tracking-tight">Top Users</h3>
        <p className="text-sm text-muted-foreground">
          Most active users by prompt count
        </p>
      </CardHeader>
      <CardContent className="pb-6">
        <Table>
          <TableHeader>
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                User
              </TableHead>
              <TableHead className="text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Prompts
              </TableHead>
              <TableHead className="text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Conversations
              </TableHead>
              <TableHead className="text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Risk
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {topUsers.map((user) => (
              <TableRow
                key={user.id}
                className="border-border/50 transition-colors hover:bg-muted/30"
              >
                <TableCell className="py-4">
                  <Link
                    href={`/users/${user.id}`}
                    className="flex items-center gap-3 transition-opacity hover:opacity-80"
                  >
                    <UserAvatar name={user.name} avatar={user.avatar} />
                    <div>
                      <p className="font-medium tracking-tight">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.team}</p>
                    </div>
                  </Link>
                </TableCell>
                <TableCell className="text-right">
                  <span className="metric-value text-sm font-semibold">
                    {user.totalPrompts}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="metric-value text-sm font-semibold">
                    {user.totalConversations}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <RiskBadge level={getRiskLevel(user.riskScore)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
