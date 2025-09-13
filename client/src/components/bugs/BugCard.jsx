import { useState } from 'react';
import { MoreVertical, Calendar, User, Sparkles, Trash2, Edit } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardAction } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const getSeverityColor = (severity) => {
  switch (severity) {
    case 'Critical': return 'bg-black text-white border-black';
    case 'High': return 'bg-red-500 text-white border-red-500';
    case 'Medium': return 'bg-yellow-500 text-black border-yellow-500';
    case 'Low': return 'bg-gray-400 text-white border-gray-400';
    default: return 'bg-gray-400 text-white border-gray-400';
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case 'Open': return 'bg-green-500 text-white border-green-500';
    case 'In Progress': return 'bg-blue-500 text-white border-blue-500';
    case 'Resolved': return 'bg-purple-500 text-white border-purple-500';
    case 'Closed': return 'bg-red-500 text-white border-red-500';
    default: return 'bg-gray-400 text-white border-gray-400';
  }
};

export const BugCard = ({ bug, onEdit, onDelete, onRegenerateAI, onTagClick }) => {
  const [showActions, setShowActions] = useState(false);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this bug?')) {
      onDelete(bug._id);
    }
  };

  return (
    <Card className="relative">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold line-clamp-2">
              {bug.title}
            </CardTitle>
            <div className="flex items-center gap-2 mt-2">
              <Badge className={getSeverityColor(bug.severity)}>
                {bug.severity}
              </Badge>
              <Badge className={getStatusColor(bug.status)}>
                {bug.status}
              </Badge>
            </div>
          </div>

          <CardAction>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowActions(!showActions)}
            >
              <MoreVertical className="size-4" />
            </Button>

            {showActions && (
              <div className="absolute right-0 top-8 bg-popover border rounded-md shadow-md py-1 z-10 min-w-32">
                <button
                  onClick={() => {
                    onEdit(bug);
                    setShowActions(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent w-full text-left"
                >
                  <Edit className="size-3" />
                  Edit
                </button>

                <button
                  onClick={() => {
                    onRegenerateAI(bug._id);
                    setShowActions(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent w-full text-left"
                >
                  <Sparkles className="size-3" />
                  Regenerate AI Tags
                </button>

                <button
                  onClick={() => {
                    handleDelete();
                    setShowActions(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent w-full text-left text-destructive"
                >
                  <Trash2 className="size-3" />
                  Delete
                </button>
              </div>
            )}
          </CardAction>
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-muted-foreground text-sm line-clamp-3 mb-3">
          {bug.description}
        </p>

        {bug.tags && bug.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {bug.tags.map((tag, index) => (
              <Badge
                key={index}
                variant="outline"
                className={`text-xs cursor-pointer hover:opacity-75 transition-opacity ${
                  tag.source === 'AI' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-gray-200 text-gray-700'
                }`}
                onClick={() => onTagClick && onTagClick(tag.value)}
              >
                {tag.source === 'AI' && <Sparkles className="size-2 mr-1" />}
                {tag.value}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            {bug.assignedTo && (
              <div className="flex items-center gap-1">
                <User className="size-3" />
                <span>{bug.assignedTo.name}</span>
              </div>
            )}

            {bug.dueDate && (
              <div className="flex items-center gap-1">
                <Calendar className="size-3" />
                <span>Due {formatDate(bug.dueDate)}</span>
              </div>
            )}
          </div>

          <span>Created {formatDate(bug.createdAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
};