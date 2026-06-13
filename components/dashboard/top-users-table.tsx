import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
    <Card>
      <CardHeader>
        <CardTitle>Top Users</CardTitle>
        <CardDescription>Most active users by prompt count</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead className="text-right">Prompts</TableHead>
              <TableHead className="text-right">Conversations</TableHead>
              <TableHead className="text-right">Risk</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {topUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Link
                    href={`/users/${user.id}`}
                    className="flex items-center gap-3 hover:underline"
                  >
                    <UserAvatar name={user.name} avatar={user.avatar} />
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.team}</p>
                    </div>
                  </Link>
                </TableCell>
                <TableCell className="text-right">{user.totalPrompts}</TableCell>
                <TableCell className="text-right">{user.totalConversations}</TableCell>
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
