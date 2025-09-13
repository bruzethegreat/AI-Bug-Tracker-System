import { useState } from 'react';
import { Plus, LogOut, LayoutGrid, List, ChevronDown, RotateCcw, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BugFilters } from '@/components/bugs/BugFilters';
import { GroupTabs } from '@/components/bugs/GroupTabs';
import { BugForm } from '@/components/bugs/BugForm';
import { useAuth } from '@/context/AuthContext';
import { useBugs } from '@/hooks/useBugs';

export const BugsList = () => {
  const [groupBy, setGroupBy] = useState('status');
  const [editingBug, setEditingBug] = useState(null);
  const [showBugForm, setShowBugForm] = useState(false);
  const { user, logout } = useAuth();
  const {
    bugs,
    loading,
    error,
    pagination,
    filters,
    updateFilters,
    nextPage,
    prevPage,
    loadMore,
    fetchBugs,
    refreshBugs,
    deleteBug,
    regenerateAITags
  } = useBugs();

  const handleEdit = (bug) => {
    setEditingBug(bug);
    setShowBugForm(true);
  };

  const handleDelete = async (bugId) => {
    const result = await deleteBug(bugId);
    if (!result.success) {
      alert(result.error);
    }
  };

  const handleRegenerateAI = async (bugId) => {
    const result = await regenerateAITags(bugId);
    if (!result.success) {
      alert(result.error);
    }
  };

  const handleCreateBug = () => {
    setEditingBug({});
    setShowBugForm(true);
  };

  const handleFormSuccess = () => {
    refreshBugs();
  };

  const handleFormClose = () => {
    setShowBugForm(false);
    setEditingBug(null);
  };

  const handleTagClick = (tagValue) => {
    updateFilters({ tags: tagValue });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading && bugs.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading bugs...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Bug Tracker</h1>
              <p className="text-muted-foreground">Welcome back, {user?.name}</p>
            </div>

            <div className="flex items-center gap-3">
              <Button onClick={handleCreateBug} className="flex items-center gap-2">
                <Plus className="size-4" />
                New Bug
              </Button>

              <Button
                variant="outline"
                onClick={logout}
                className="flex items-center gap-2"
              >
                <LogOut className="size-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <LayoutGrid className="size-4" />
                <span className="text-sm font-medium">Group by:</span>
                <Select value={groupBy} onValueChange={setGroupBy}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="status">Status</SelectItem>
                    <SelectItem value="severity">Severity</SelectItem>
                    <SelectItem value="none">None</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="text-sm text-muted-foreground">
              {pagination.total} total bugs
            </div>
          </div>

          <BugFilters filters={filters} onFiltersChange={updateFilters} />

          {error && (
            <div className="text-destructive text-center p-4 bg-destructive/10 rounded-md">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground">Loading...</div>
            </div>
          ) : bugs.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground mb-4">
                No bugs found. Create your first bug report!
              </div>
              <Button onClick={handleCreateBug} className="flex items-center gap-2">
                <Plus className="size-4" />
                Create Bug
              </Button>
            </div>
          ) : (
            <>
              <GroupTabs
                bugs={bugs}
                groupBy={groupBy}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onRegenerateAI={handleRegenerateAI}
                onTagClick={handleTagClick}
              />

              {pagination.hasNext && (
                <div className="flex justify-center py-8">
                  <Button
                    onClick={loadMore}
                    disabled={loading}
                    variant="outline"
                    size="lg"
                    className="flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <RotateCcw className="size-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <ChevronDown className="size-4" />
                        Load More ({pagination.total - bugs.length} remaining)
                      </>
                    )}
                  </Button>
                </div>
              )}

              <div className="text-center text-sm text-muted-foreground py-4">
                Showing {bugs.length} of {pagination.total} total bugs
              </div>
            </>
          )}
        </div>
      </main>

      <BugForm
        bug={editingBug}
        isOpen={showBugForm}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
      />

      {bugs.length > 10 && (
        <Button
          onClick={scrollToTop}
          size="icon"
          className="fixed bottom-6 right-6 z-50 shadow-lg"
          title="Back to top"
        >
          <ArrowUp className="size-4" />
        </Button>
      )}
    </div>
  );
};