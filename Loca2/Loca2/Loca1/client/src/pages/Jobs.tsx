import { useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { useJobs } from "@/hooks/use-jobs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Plus, AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { CreateJobModal } from "@/components/CreateModals";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function JobsPage() {
  const { data: jobs, isLoading } = useJobs();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Hiring");
  const { user } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);

  const filteredJobs = jobs?.filter(j => {
    const matchesSearch = j.title.toLowerCase().includes(search.toLowerCase()) || 
                         j.description.toLowerCase().includes(search.toLowerCase());
    const matchesType = j.type === activeTab;
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Header 
        title="Jobs & Gigs" 
        onSearch={setSearch}
        action={user && (
          <Button size="icon" className="rounded-full shadow-lg h-8 w-8" onClick={() => setOpenModal(true)}>
            <Plus className="w-5 h-5" />
          </Button>
        )}
      />

      <div className="max-w-7xl mx-auto px-4 mt-6">
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-200 flex gap-1">
            <button
              onClick={() => setActiveTab("Hiring")}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === "Hiring"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:bg-slate-50"
              }`}
            >
              Hiring Neighbors
            </button>
            <button
              onClick={() => setActiveTab("Offering")}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === "Offering"
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-muted-foreground hover:bg-slate-50"
              }`}
            >
              Neighbors Offering Services
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-40 rounded-2xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredJobs?.map(job => (
              <div key={job.id} onClick={() => setSelectedJob(job)} className="cursor-pointer">
                <JobCard job={job} />
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredJobs?.length === 0 && (
          <div className="text-center py-20 text-muted-foreground bg-white rounded-2xl border border-dashed border-slate-200">
            <p className="text-lg font-medium mb-1">No postings found</p>
            <p className="text-sm">Be the first to post in this category!</p>
          </div>
        )}
      </div>

      <JobDetailsModal 
        job={selectedJob} 
        open={!!selectedJob} 
        onOpenChange={(open) => !open && setSelectedJob(null)} 
        currentUser={user}
      />

      <CreateJobModal open={openModal} onOpenChange={setOpenModal} />
      <BottomNav />
    </div>
  );
}

function JobDetailsModal({ job, open, onOpenChange, currentUser }: any) {
  const { toast } = useToast();
  if (!job) return null;

  const whatsappUrl = `https://wa.me/${job.whatsapp}?text=Hi, I'm interested in "${job.title}" listed on Loca.`;
  const isOwner = currentUser?.id === job.employerId;

  const handleReport = () => {
    toast({
      title: "Report submitted",
      description: "Thank you for keeping our community safe. We will review this posting.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl bg-white p-6">
        <DialogHeader className="mb-6">
          <div className="flex justify-between items-start gap-4">
            <div>
              <DialogTitle className="text-2xl font-bold">{job.title}</DialogTitle>
              <div className="mt-2">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  job.type === "Hiring" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                }`}>
                  {job.type === "Hiring" ? "Hiring" : "Offering"}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-primary bg-primary/5 px-3 py-1 rounded-xl whitespace-nowrap">
                {job.salary}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <h4 className="text-sm font-bold text-foreground mb-2">Description</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{job.description}</p>
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <Button 
              className="w-full rounded-xl h-12 font-bold bg-primary hover:bg-blue-700 shadow-lg shadow-primary/20"
              onClick={() => window.open(whatsappUrl, '_blank')}
            >
              <MessageCircle className="w-5 h-5 mr-2" /> Contact Neighbor
            </Button>
            
            {!isOwner && (
              <Button 
                variant="ghost" 
                className="w-full text-muted-foreground hover:text-destructive hover:bg-destructive/5 font-medium text-xs"
                onClick={handleReport}
              >
                <AlertTriangle className="w-3 h-3 mr-2" /> Report this posting
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function JobCard({ job }: { job: any }) {
  return (
    <Card className="border border-slate-100 shadow-sm card-hover rounded-2xl bg-white overflow-hidden flex flex-col h-full group">
      <CardContent className="p-5 flex flex-col h-full">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-base text-foreground leading-tight group-hover:text-primary transition-colors">{job.title}</h3>
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
            job.type === "Hiring" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
          }`}>
            {job.type === "Hiring" ? "Hiring" : "Offering"}
          </span>
        </div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-primary font-bold text-sm bg-primary/5 px-2 py-0.5 rounded-lg">
            {job.salary}
          </span>
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-4 leading-relaxed">
          {job.description}
        </p>
      </CardContent>
    </Card>
  );
}
