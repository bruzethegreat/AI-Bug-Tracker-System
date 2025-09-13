import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { BugCard } from './BugCard';

const groupBugsByStatus = (bugs) => {
  return bugs.reduce((groups, bug) => {
    const status = bug.status || 'Open';
    if (!groups[status]) groups[status] = [];
    groups[status].push(bug);
    return groups;
  }, {});
};

const groupBugsBySeverity = (bugs) => {
  return bugs.reduce((groups, bug) => {
    const severity = bug.severity || 'Low';
    if (!groups[severity]) groups[severity] = [];
    groups[severity].push(bug);
    return groups;
  }, {});
};

export const GroupTabs = ({ bugs, groupBy, onEdit, onDelete, onRegenerateAI, onTagClick }) => {
  const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
  const severities = ['Critical', 'High', 'Medium', 'Low'];

  if (groupBy === 'status') {
    const groupedBugs = groupBugsByStatus(bugs);

    return (
      <Tabs defaultValue="Open" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          {statuses.map((status) => (
            <TabsTrigger key={status} value={status} className="flex items-center gap-2">
              {status}
              {groupedBugs[status] && (
                <Badge variant="secondary" className="ml-1">
                  {groupedBugs[status].length}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {statuses.map((status) => (
          <TabsContent key={status} value={status} className="mt-4">
            {groupedBugs[status] && groupedBugs[status].length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {groupedBugs[status].map((bug) => (
                  <BugCard
                    key={bug._id}
                    bug={bug}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onRegenerateAI={onRegenerateAI}
                    onTagClick={onTagClick}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No bugs with status "{status}"
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    );
  }

  if (groupBy === 'severity') {
    const groupedBugs = groupBugsBySeverity(bugs);

    return (
      <Tabs defaultValue="Critical" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          {severities.map((severity) => (
            <TabsTrigger key={severity} value={severity} className="flex items-center gap-2">
              {severity}
              {groupedBugs[severity] && (
                <Badge variant="secondary" className="ml-1">
                  {groupedBugs[severity].length}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {severities.map((severity) => (
          <TabsContent key={severity} value={severity} className="mt-4">
            {groupedBugs[severity] && groupedBugs[severity].length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {groupedBugs[severity].map((bug) => (
                  <BugCard
                    key={bug._id}
                    bug={bug}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onRegenerateAI={onRegenerateAI}
                    onTagClick={onTagClick}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No bugs with severity "{severity}"
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {bugs.map((bug) => (
        <BugCard
          key={bug._id}
          bug={bug}
          onEdit={onEdit}
          onDelete={onDelete}
          onRegenerateAI={onRegenerateAI}
        />
      ))}
    </div>
  );
};