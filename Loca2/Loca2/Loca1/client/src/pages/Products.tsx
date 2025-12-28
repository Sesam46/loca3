import { useState } from "react";
import { BottomNav } from "@/components/BottomNav";
import { Header } from "@/components/Header";
import { useProducts } from "@/hooks/use-products";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageCircle, Plus, Filter, AlertTriangle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { CreateProductModal } from "@/components/CreateModals";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function ProductsPage() {
  const { data: products, isLoading } = useProducts();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const { user } = useAuth();
  const [openModal, setOpenModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const categories = ["All", "Electronics", "Furniture", "Clothing", "Books", "Tools", "Vehicles", "Other"];

  const filteredProducts = products?.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
                         p.description.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const CategoryList = () => (
    <nav className="space-y-1">
      {categories.map(cat => (
        <button
          key={cat}
          onClick={() => setSelectedCategory(cat)}
          className={`w-full text-left px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            selectedCategory === cat 
              ? "bg-primary text-white shadow-md shadow-primary/20" 
              : "text-muted-foreground hover:bg-slate-50 hover:text-foreground"
          }`}
        >
          {cat}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Header 
        title="Marketplace" 
        onSearch={setSearch} 
        action={
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full md:hidden h-8 w-8">
                  <Filter className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] bg-white">
                <SheetHeader className="mb-4">
                  <SheetTitle className="text-left">Categories</SheetTitle>
                </SheetHeader>
                <CategoryList />
              </SheetContent>
            </Sheet>
            
            {user && (
              <Button size="icon" className="rounded-full shadow-lg h-8 w-8" onClick={() => setOpenModal(true)}>
                <Plus className="w-5 h-5" />
              </Button>
            )}
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 mt-6 flex flex-col md:flex-row gap-6">
        {/* Sidebar - Desktop Only */}
        <aside className="hidden md:block w-64 flex-shrink-0 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm sticky top-6">
            <h2 className="text-lg font-bold mb-4 px-2">Categories</h2>
            <CategoryList />
          </div>
        </aside>

        {/* Product Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => <ProductSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts?.map(product => (
                <div key={product.id} onClick={() => setSelectedProduct(product)} className="cursor-pointer">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
          
          {!isLoading && filteredProducts?.length === 0 && (
            <div className="text-center py-20 text-muted-foreground bg-white rounded-2xl border border-dashed border-slate-200">
              <p className="text-lg font-medium mb-1">No products found</p>
              <p className="text-sm">Try adjusting your filters or search terms.</p>
            </div>
          )}
        </div>
      </div>

      <ProductDetailsModal 
        product={selectedProduct} 
        open={!!selectedProduct} 
        onOpenChange={(open) => !open && setSelectedProduct(null)} 
        currentUser={user}
      />

      <CreateProductModal open={openModal} onOpenChange={setOpenModal} />
      <BottomNav />
    </div>
  );
}

function ProductDetailsModal({ product, open, onOpenChange, currentUser }: any) {
  const { toast } = useToast();
  if (!product) return null;

  const whatsappUrl = `https://wa.me/${product.whatsapp}?text=Hi, I'm interested in your ${product.title} listed on Loca.`;
  const isOwner = currentUser?.id === product.sellerId;

  const handleReport = () => {
    toast({
      title: "Report submitted",
      description: "Thank you for keeping our community safe. We will review this listing.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl bg-white p-0 overflow-hidden">
        <div className="aspect-video w-full overflow-hidden bg-slate-100">
          <img src={product.image} alt={product.title} className="w-full h-full object-cover" />
        </div>
        <div className="p-6">
          <DialogHeader className="mb-4">
            <div className="flex justify-between items-start gap-4">
              <div>
                <DialogTitle className="text-2xl font-bold">{product.title}</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1">{product.category}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-primary">R{product.price}</span>
              </div>
            </div>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-bold text-foreground mb-1">Description</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            <div className="pt-4 flex flex-col gap-3">
              <Button 
                className="w-full rounded-xl h-12 font-bold bg-primary hover:bg-blue-700 shadow-lg shadow-primary/20"
                onClick={() => window.open(whatsappUrl, '_blank')}
              >
                <MessageCircle className="w-5 h-5 mr-2" /> Contact Seller on WhatsApp
              </Button>
              
              {!isOwner && (
                <Button 
                  variant="ghost" 
                  className="w-full text-muted-foreground hover:text-destructive hover:bg-destructive/5 font-medium text-xs"
                  onClick={handleReport}
                >
                  <AlertTriangle className="w-3 h-3 mr-2" /> Report this listing
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ProductCard({ product }: { product: any }) {
  return (
    <Card className="border border-slate-100 shadow-sm card-hover rounded-2xl overflow-hidden flex flex-col h-full bg-white group">
      <div className="aspect-[4/3] overflow-hidden bg-slate-100 relative">
        <img 
          src={product.image} 
          alt={product.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
      </div>
      <CardContent className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2 gap-2">
          <h3 className="font-bold text-sm leading-tight line-clamp-2 text-foreground group-hover:text-primary transition-colors">{product.title}</h3>
          <span className="text-primary font-bold text-sm whitespace-nowrap bg-primary/5 px-2 py-0.5 rounded-lg">R{product.price}</span>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{product.description}</p>
      </CardContent>
    </Card>
  );
}

function ProductSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-32 w-full rounded-2xl" />
      <Skeleton className="h-4 w-3/4 rounded-md" />
      <Skeleton className="h-3 w-1/2 rounded-md" />
    </div>
  );
}
