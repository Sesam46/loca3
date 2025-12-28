import { useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { useRequests } from "@/hooks/use-requests";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { CreateRequestModal } from "@/components/CreateModals";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function RequestsPage() {
  const { data: requests, isLoading } = useRequests();
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const filteredRequests = requests?.filter(r => 
    r.title.toLowerCase().includes(search.toLowerCase()) || 
    r.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Header 
        title="Community Requests" 
        onSearch={setSearch}
        action={user && (
          <Button size="icon" className="rounded-full shadow-lg h-8 w-8" onClick={() => setOpenModal(true)}>
            <Plus className="w-5 h-5" />
          </Button>
        )}
      />

      <div className="max-w-xl mx-auto px-4 mt-6 space-y-4">
        {isLoading ? (
          [1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-2xl w-full" />)
        ) : (
          filteredRequests?.map(request => (
            <div key={request.id} onClick={() => setSelectedRequest(request)} className="cursor-pointer">
              <RequestCard request={request} />
            </div>
          ))
        )}

        {!isLoading && filteredRequests?.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            No requests found. Be the first to ask!
          </div>
        )}
      </div>

      <RequestDetailsModal 
        request={selectedRequest} 
        open={!!selectedRequest} 
        onOpenChange={(open) => !open && setSelectedRequest(null)} 
        currentUser={user}
      />

      <CreateRequestModal open={openModal} onOpenChange={setOpenModal} />
      <BottomNav />
    </div>
  );
}

function RequestDetailsModal({ request, open, onOpenChange, currentUser }: any) {
  const { toast } = useToast();
  if (!request) return null;

  const isOwner = currentUser?.id === request.requesterId;

  const handleReport = () => {
    toast({
      title: "Report submitted",
      description: "Thank you for keeping our community safe. We will review this request.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
        <DialogHeader className="mb-6">
          <div className="flex justify-between items-start gap-4">
            <div>
              <DialogTitle className="text-2xl font-bold">{request.title}</DialogTitle>
            </div>
            {request.budget && (
              <div className="text-right">
                <span className="text-lg font-bold text-primary bg-primary/5 px-3 py-1 rounded-xl whitespace-nowrap">
                  {request.budget}
                </span>
              </div>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-bold text-foreground mb-2">Description</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{request.description}</p>
          </div>

          <div className="pt-2">
            {!isOwner && (
              <Button 
                variant="ghost" 
                className="w-full text-muted-foreground hover:text-destructive hover:bg-destructive/5 font-medium text-xs"
                onClick={handleReport}
              >
                <AlertTriangle className="w-3 h-3 mr-2" /> Report this request
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function RequestCard({ request }: { request: any }) {
  return (
    <Card className="border border-slate-100 shadow-sm card-hover rounded-2xl bg-white w-full group">
      <CardContent className="p-5">
        <h3 className="font-bold text-base text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">{request.title}</h3>
        {request.budget && (
           <div className="flex items-center gap-2 mb-3">
             <span className="text-sm font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-lg">
               {request.budget}
             </span>
           </div>
        )}
        
        <p className="text-sm text-muted-foreground leading-relaxed">
          {request.description}
        </p>
      </CardContent>
    </Card>
  );
}
