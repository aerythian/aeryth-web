"use client";

import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { SearchInput } from "@/components/common/search-input";
import { ModelBadge } from "@/components/common/model-badge";
import { RiskBadge } from "@/components/common/risk-badge";
import { PromptDrawer } from "@/components/prompts/prompt-drawer";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { prompts, users, modelUsage } from "@/lib/mock";
import { Prompt, RiskLevel } from "@/lib/types";

export default function PromptsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<string>("all");
  const [selectedModel, setSelectedModel] = useState<string>("all");
  const [selectedRisk, setSelectedRisk] = useState<string>("all");
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filteredPrompts = prompts.filter(prompt => {
    const matchesSearch = prompt.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesUser = selectedUser === "all" || prompt.userId === selectedUser;
    const matchesModel = selectedModel === "all" || prompt.model === selectedModel;
    const matchesRisk = selectedRisk === "all" || prompt.riskLevel === selectedRisk;

    return matchesSearch && matchesUser && matchesModel && matchesRisk;
  });

  const handlePromptClick = (prompt: Prompt) => {
    setSelectedPrompt(prompt);
    setDrawerOpen(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prompts</h1>
          <p className="text-muted-foreground">
            Explore and analyze all AI prompts
          </p>
        </div>

        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <SearchInput
            placeholder="Search prompts..."
            value={searchQuery}
            onChange={setSearchQuery}
            className="flex-1"
          />

          <div className="flex gap-2">
            <Select value={selectedUser} onValueChange={(value) => setSelectedUser(value || "all")}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Users" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Users</SelectItem>
                {users.map(user => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedModel} onValueChange={(value) => setSelectedModel(value || "all")}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Models" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Models</SelectItem>
                {modelUsage.map(model => (
                  <SelectItem key={model.model} value={model.model}>
                    {model.model}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedRisk} onValueChange={(value) => setSelectedRisk(value || "all")}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All Risk Levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Model</TableHead>
                <TableHead className="max-w-md">Prompt</TableHead>
                <TableHead className="text-right">Tokens</TableHead>
                <TableHead className="text-right">Risk</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPrompts.slice(0, 50).map((prompt) => {
                const user = users.find(u => u.id === prompt.userId);
                return (
                  <TableRow
                    key={prompt.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => handlePromptClick(prompt)}
                  >
                    <TableCell className="text-sm">{formatDate(prompt.createdAt)}</TableCell>
                    <TableCell className="text-sm">{user?.name || 'Unknown'}</TableCell>
                    <TableCell>
                      <ModelBadge model={prompt.model} provider={prompt.provider} />
                    </TableCell>
                    <TableCell className="max-w-md truncate">{prompt.content}</TableCell>
                    <TableCell className="text-right">{prompt.tokens}</TableCell>
                    <TableCell className="text-right">
                      <RiskBadge level={prompt.riskLevel} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {filteredPrompts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No prompts found matching your filters.</p>
          </div>
        )}

        {filteredPrompts.length > 50 && (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground">
              Showing first 50 of {filteredPrompts.length} prompts. Refine your filters to see more specific results.
            </p>
          </div>
        )}
      </div>

      <PromptDrawer
        prompt={selectedPrompt}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </AppLayout>
  );
}
