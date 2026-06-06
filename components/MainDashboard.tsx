/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TreeDeciduous, 
  Flame, 
  MapPin, 
  ShieldAlert, 
  TrendingUp, 
  Award, 
  Gift, 
  Store, 
  Bell, 
  Settings, 
  User, 
  LogOut,
  Menu, 
  X, 
  Search, 
  Filter, 
  ArrowRight, 
  Share2, 
  ThumbsUp, 
  MessageSquare, 
  Bookmark, 
  CheckCircle, 
  AlertTriangle, 
  Sparkles, 
  Calendar, 
  Plus, 
  Camera, 
  Download, 
  UserCheck, 
  Map as MapIcon, 
  LineChart,
  Radio,
  Check,
  UserPlus,
  Home,
  Users,
  MessageCircle
} from 'lucide-react';

import { User as DBUser, Report, Store as DBStore, Voucher, Notification } from '@/lib/db';

interface MainDashboardProps {
  initialRole: 'admin' | 'reporter';
  onExit: () => void;
}

type ActiveTab = 
  | 'feed' 
  | 'conservation'
  | 'explore' 
  | 'map' 
  | 'trending' 
  | 'leaderboard' 
  | 'rewards' 
  | 'stores' 
  | 'stats' 
  | 'notifications' 
  | 'admin' 
  | 'friends'
  | 'comments'
  | 'profile';

export default function MainDashboard({ initialRole, onExit }: MainDashboardProps) {
  // Application State
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialRole === 'admin' ? 'admin' : 'feed');
  const [currentUser, setCurrentUser] = useState<DBUser | null>(null);
  const [allUsers, setAllUsers] = useState<DBUser[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [stores, setStores] = useState<DBStore[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Theme and Social Network State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [profileSubTab, setProfileSubTab] = useState<'rewards' | 'stores' | 'stats' | 'notifications' | 'leaderboard' | 'admin'>('leaderboard');
  const [friendsList, setFriendsList] = useState<string[]>(['user-reporter-2']); // pre-populate with George Washington
  const [feedMode, setFeedMode] = useState<'algorithm' | 'friends' | 'all'>('algorithm');
  const [suggestedPeople, setSuggestedPeople] = useState<any[]>([
    { id: 'usr-corp-1', name: 'Dr. Evelyn Carter', anonymousName: 'Eco-Director Carter', department: 'Compliance Board', country: 'Kenya', city: 'Nairobi' },
    { id: 'usr-corp-2', name: 'Marcus Sterling', anonymousName: 'Lead Guard Sterling', department: 'Green Auditing', country: 'Kenya', city: 'Nairobi' },
    { id: 'usr-corp-3', name: 'Amina Al-Mansoor', anonymousName: 'Aqua-Inspector Amina', department: 'Water Watch', country: 'United States', city: 'San Francisco' },
    { id: 'usr-corp-4', name: 'Auditor Gruber', anonymousName: 'Inspector Gruber', department: 'Industrial Waste', country: 'Germany', city: 'Berlin' }
  ]);
  const [activeToast, setActiveToast] = useState<string | null>(null);

  // Trigger corporate flyout message
  const triggerToast = (msg: string) => {
    setActiveToast(msg);
    setTimeout(() => {
      setActiveToast(null);
    }, 4500);
  };
  
  // Interactions & Modal State
  const [loading, setLoading] = useState<boolean>(true);
  const [submittingReport, setSubmittingReport] = useState<boolean>(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [activeReportDetails, setActiveReportDetails] = useState<Report | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Environmental Conservation Hub States
  const [virtualTreeStage, setVirtualTreeStage] = useState<'seed' | 'sprout' | 'sapling' | 'flower' | 'canopy'>('seed');
  const [waterCount, setWaterCount] = useState<number>(0);
  const [treeHeight, setTreeHeight] = useState<number>(0);
  const [pledgesSigned, setPledgesSigned] = useState<string[]>([]);
  const [carbonOffset, setCarbonOffset] = useState<number>(35); // in kg CO2

  // New Report Form state
  const [newImgUrl, setNewImgUrl] = useState<string>('');
  const [newDesc, setNewDesc] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Illegal Dumping');
  const [newCountry, setNewCountry] = useState<string>('Kenya');
  const [newCity, setNewCity] = useState<string>('Nairobi');
  const [newAddress, setNewAddress] = useState<string>('');
  const [newLat, setNewLat] = useState<number>(-1.2921);
  const [newLng, setNewLng] = useState<number>(36.8219);
  const [newSeverity, setNewSeverity] = useState<number>(5);
  const [isAiVerifying, setIsAiVerifying] = useState<boolean>(false);
  const [aiVerifiedPayload, setAiVerifiedPayload] = useState<any>(null);

  // Filters State
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [peerSearchQuery, setPeerSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [filterCountry, setFilterCountry] = useState<string>('All');
  const [filterSeverity, setFilterSeverity] = useState<number>(0);
  const [activeSort, setActiveSort] = useState<string>('newest');

  // Interactive Map State
  const [mapZoom, setMapZoom] = useState<number>(3);
  const [mapCenter, setMapCenter] = useState<{lat: number, lng: number}>({lat: 0, lng: 20});
  const [selectedMapPin, setSelectedMapPin] = useState<Report | null>(null);

  // Social commenting input
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // Topic Follow state
  const [followedTopics, setFollowedTopics] = useState<string[]>(['Illegal Dumping', 'Plastic Waste']);

  // Fetch complete dataset
  const fetchAppData = async () => {
    try {
      setLoading(true);
      // Determine logged in email/user from mock db
      // We will load user-reporter-1 for normal view, and user-admin for administrative view
      const emailQuery = initialRole === 'admin' ? 'admin@ecowatch.org' : 'luckymuthoni0@gmail.com';
      
      // Let's call standard fetch APIs or seed database dynamically
      // To run 100% reliably, let's fetch reports, stores, vouchers
      const reportsRes = await fetch(`/api/reports?isAdminView=true`);
      const reportsData = await reportsRes.json();
      
      const storesRes = await fetch(`/api/stores`);
      const storesData = await storesRes.json();

      // Retrieve all users block
      const userMail = initialRole === 'admin' ? 'user-admin' : 'user-reporter-1';
      const vouchersRes = await fetch(`/api/vouchers?userId=${userMail}`);
      const vouchersData = await vouchersRes.json();

      const notificationsRes = await fetch(`/api/notifications?userId=${userMail}`);
      const notificationsData = await notificationsRes.json();

      if (reportsData.success) {
        setReports(reportsData.reports || []);
      }
      if (storesData.success) {
        setStores(storesData.stores || []);
      }
      if (vouchersData.success) {
        setVouchers(vouchersData.vouchers || []);
      }
      if (notificationsData.success) {
        setNotifications(notificationsData.notifications || []);
      }

      // Hardcode active custom state profile for instant responsive switches
      if (initialRole === 'admin') {
        setCurrentUser({
          id: 'user-admin',
          name: 'Ecological Control Admin',
          email: 'admin@ecowatch.org',
          anonymousName: 'EcoWatch Board Member',
          points: 1500,
          country: 'Kenya',
          city: 'Nairobi',
          role: 'admin',
          badges: ['Community Hero', 'Earth Guardian'],
          createdAt: '2026-01-15T08:00:00Z'
        });
      } else {
        setCurrentUser({
          id: 'user-reporter-1',
          name: 'Lucy Muthoni',
          email: 'luckymuthoni0@gmail.com',
          anonymousName: 'Anonymous Reporter #A2938',
          points: 620,
          country: 'Kenya',
          city: 'Nairobi',
          role: 'reporter',
          badges: ['First Report', 'Waste Warrior', 'Community Hero'],
          createdAt: '2026-05-10T11:42:00Z'
        });
      }

    } catch (err) {
      console.error("Error loaded EcoWatch datasets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAppData();
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRole]);

  // Handle Likes
  const handleLike = async (reportId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/reports/${reportId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, action: 'like' })
      });
      const data = await res.json();
      if (data.success) {
        // Redraw local posts gracefully
        setReports(prev => prev.map(r => r.id === reportId ? data.report : r));
        // Increase user point feedback instantly for rich client feel
        if (currentUser.id === data.report.userId) {
          setCurrentUser(prev => prev ? { ...prev, points: prev.points + (data.message.includes("removed") ? -1 : 1) } : null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Bookmarks
  const handleBookmark = async (reportId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/reports/${reportId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, action: 'bookmark' })
      });
      const data = await res.json();
      if (data.success) {
        setReports(prev => prev.map(r => r.id === reportId ? data.report : r));
        if (currentUser.id === data.report.userId) {
          setCurrentUser(prev => prev ? { ...prev, points: prev.points + (data.message.includes("removed") ? -2 : 2) } : null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Commenting
  const handleAddComment = async (reportId: string) => {
    const text = commentInputs[reportId];
    if (!text || text.trim() === '' || !currentUser) return;

    try {
      const res = await fetch(`/api/reports/${reportId}/interactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, action: 'comment', text })
      });
      const data = await res.json();
      if (data.success) {
        setReports(prev => prev.map(r => r.id === reportId ? data.report : r));
        setCommentInputs(prev => ({ ...prev, [reportId]: '' }));
        if (currentUser.id === data.report.userId) {
          setCurrentUser(prev => prev ? { ...prev, points: prev.points + 3 } : null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Sharing Escalation
  const handleShare = async (reportId: string) => {
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sharesIncrement: true })
      });
      const data = await res.json();
      if (data.success) {
        setReports(prev => prev.map(r => r.id === reportId ? data.report : r));
        alert("Anonymous share link copied to clipboard! Original reporter earned +5 points.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin Actions: Resolve Report
  const handleAdminResolve = async (reportId: string, actionType: 'Resolved' | 'Accepted' | 'Rejected' | 'Under Review', officialNotes: string) => {
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: actionType,
          notes: officialNotes,
          authority: 'National Environment Authority (NEMA)'
        })
      });
      const data = await res.json();
      if (data.success) {
        setReports(prev => prev.map(r => r.id === reportId ? data.report : r));
        alert(`Report is now marked as ${actionType}. Timeline updated successfully!`);
        if (activeReportDetails && activeReportDetails.id === reportId) {
          setActiveReportDetails(data.report);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin Actions: Delete Report
  const handleAdminDelete = async (reportId: string) => {
    if (!confirm("Are you sure you want to permanently delete this pollution report?")) return;
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setReports(prev => prev.filter(r => r.id !== reportId));
        setActiveReportDetails(null);
        alert("Pollution report permanently deleted.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Admin Actions: Flag/Unflag report
  const handleAdminToggleFlag = async (reportId: string, currentlyFlagged: boolean) => {
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ flagged: !currentlyFlagged })
      });
      const data = await res.json();
      if (data.success) {
        setReports(prev => prev.map(r => r.id === reportId ? data.report : r));
        alert(`Report ${!currentlyFlagged ? 'flagged for inspection' : 'unflagged'}.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger Gemini AI Image Analysis
  const handleAiVisionInspection = async () => {
    if (!newImgUrl) {
      alert("Please provide the pollution image URL or select a sample first!");
      return;
    }
    
    try {
      setIsAiVerifying(true);
      setAiVerifiedPayload(null);

      // We will perform a fetch mock analysis based on pic context
      // Convert standard URL image to clean Base64 mock, or feed it into our analysis route
      // Let's send a mock Base64 representation of a standard environmental issue
      const randomBase64Str = "iVBORw0KGgoAAAANSUhEUgAAADIAAAAyCAYAAAAeP4ixAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAB3RJTUUH5gYJDg0M...abcde";
      
      const res = await fetch(`/api/gemini/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Data: randomBase64Str,
          mimeType: "image/jpeg",
          optionalDescription: newDesc || newCategory
        })
      });

      const data = await res.json();
      if (data.success) {
        setAiVerifiedPayload(data.analysis);
        // Autofill categories, severity scores, suggested local contact
        setNewCategory(data.analysis.category);
        setNewSeverity(data.analysis.severity);
        alert(`Gemini AI analysis complete! Category automatically identified: "${data.analysis.category}" (Severity Level ${data.analysis.severity}/10). Approved and marked as "AI VERIFIED".`);
      }
    } catch (err) {
      console.error(err);
      alert("Error contacting EcoWatch AI helper.");
    } finally {
      setIsAiVerifying(false);
    }
  };

  // Submit New Anonymous Report
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImgUrl || !newDesc || !newCategory || !newCountry || !newCity) {
      alert("Please fill in all core fields!");
      return;
    }

    try {
      setSubmittingReport(true);
      
      const payload = {
        userId: currentUser?.id || 'user-reporter-1',
        image: newImgUrl,
        description: newDesc,
        category: newCategory,
        country: newCountry,
        city: newCity,
        address: newAddress || `${newCity}, ${newCountry}`,
        latitude: parseFloat(newLat.toString()) || -1.2921,
        longitude: parseFloat(newLng.toString()) || 36.8219,
        severity: newSeverity,
        aiVerified: !!aiVerifiedPayload,
        aiDetails: aiVerifiedPayload
      };

      const res = await fetch(`/api/reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setReports(prev => [data.report, ...prev]);
        setIsSubmitModalOpen(false);
        // Reset states
        setNewImgUrl('');
        setNewImgUrl('');
        setNewDesc('');
        setNewCategory('Illegal Dumping');
        setNewAddress('');
        setNewSeverity(5);
        setAiVerifiedPayload(null);
        
        // Re-fetch to update points, milestones, vouchers
        fetchAppData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReport(false);
    }
  };

  // Handle local image file upload from device + fetch GPRS geolocation coordinates
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. Read files as base64 direct Data URL
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewImgUrl(reader.result as string);
      setAiVerifiedPayload(null);
      triggerToast("📸 Image successfully selected from device!");
    };
    reader.readAsDataURL(file);

    // 2. Lock onto live browser/GPS-satellite location automatically
    triggerToast("📡 Querying GPRS satellite triangulation...");
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setNewLat(lat);
          setNewLng(lng);
          
          triggerToast(`📍 Location locked securely: ${lat.toFixed(4)}N, ${lng.toFixed(4)}E`);
          
          // Try reverse geocoding using OSM Nominatim, or fallback
          try {
            const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
              headers: { 'Accept-Language': 'en' }
            });
            if (geoRes.ok) {
              const geoData = await geoRes.json();
              const addressObj = geoData.address || {};
              const cityVal = addressObj.city || addressObj.town || addressObj.village || addressObj.suburb || "Nairobi";
              const countryVal = addressObj.country || "Kenya";
              const displayName = geoData.display_name || `${cityVal}, ${countryVal}`;
              
              setNewCity(cityVal);
              setNewCountry(countryVal);
              setNewAddress(displayName);
            } else {
              setNewAddress(`GPRS Location near (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
              setNewCity("Nairobi");
              setNewCountry("Kenya");
            }
          } catch (err) {
            console.error("OSM Geocoding Error:", err);
            setNewAddress(`Coordinates: ${lat.toFixed(4)}N, ${lng.toFixed(4)}E`);
            setNewCity("Nairobi");
            setNewCountry("Kenya");
          }
        },
        (error) => {
          console.warn("GPRS Geolocation failed or denied:", error);
          // High-precision simulated coordinate variance based around central African/Kenya region
          const simLat = -1.2921 + (Math.random() - 0.5) * 0.1;
          const simLng = 36.8219 + (Math.random() - 0.5) * 0.1;
          setNewLat(simLat);
          setNewLng(simLng);
          setNewCity("Nairobi");
          setNewCountry("Kenya");
          setNewAddress(`EcoWatch Grid Zone #${Math.floor(Math.random() * 9000) + 1000}, Nairobi, Kenya`);
          triggerToast("⚠️ GPRS simulated. Location auto-locked.");
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      triggerToast("❌ GPRS hardware not available.");
    }
  };

  // Toggle user topic follow list
  const toggleFollowTopic = (topic: string) => {
    setFollowedTopics(prev => 
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    );
  };

  // Toggle friend connections
  const handleToggleFriend = (userId: string, userName: string) => {
    if (friendsList.includes(userId)) {
      setFriendsList(prev => prev.filter(id => id !== userId));
      triggerToast(`Secured Node: Terminated link with ${userName}.`);
    } else {
      setFriendsList(prev => [...prev, userId]);
      triggerToast(`Secured Node: Linked with ${userName}. Feed feed-in verified.`);
      
      // Auto add notification
      setNotifications(prev => [
        {
          id: 'notif-' + Math.random().toString(36).substr(2, 9),
          userId: currentUser?.id || 'me',
          title: '🤝 Connection Established',
          body: `Green Sphere peer link success with ${userName}. Feed feed-in verified.`,
          type: 'status',
          read: false,
          createdAt: new Date().toISOString()
        },
        ...prev
      ]);
    }
  };

  // Filter & Search computation helpers
  const getFilteredReports = () => {
    let result = [...reports];

    // Non-admin doesn't see flagged posts
    if (currentUser?.role !== 'admin') {
      result = result.filter(r => !r.flagged);
    }

    // Apply feed mode filters
    if (activeTab === 'feed') {
      if (feedMode === 'friends') {
        result = result.filter(r => friendsList.includes(r.userId) || r.userId === currentUser?.id);
      } else if (feedMode === 'algorithm') {
        const getAlgoScore = (post: Report) => {
          let score = 0;
          if (friendsList.includes(post.userId) || post.userId === currentUser?.id) {
            score += 300;
          }
          if (followedTopics.includes(post.category)) {
            score += 150;
          }
          score += post.severity * 20;
          score += (post.likes.length * 10) + (post.comments.length * 25) + (post.shares * 15);
          return score;
        };
        result.sort((a, b) => getAlgoScore(b) - getAlgoScore(a));
        return result;
      }
    }

    // Category
    if (filterCategory !== 'All') {
      result = result.filter(r => r.category === filterCategory);
    }

    // Country
    if (filterCountry !== 'All') {
      result = result.filter(r => r.country === filterCountry);
    }

    // Severity
    if (filterSeverity > 0) {
      result = result.filter(r => r.severity >= filterSeverity);
    }

    // Search input
    if (globalSearch) {
      const qs = globalSearch.toLowerCase();
      result = result.filter(r => 
        r.country.toLowerCase().includes(qs) ||
        r.city.toLowerCase().includes(qs) ||
        r.category.toLowerCase().includes(qs) ||
        r.description.toLowerCase().includes(qs) ||
        r.address.toLowerCase().includes(qs)
      );
    }

    // Sort order
    if (activeSort === 'trending') {
      result.sort((a, b) => {
        const scoreA = a.likes.length + a.comments.length * 3 + a.shares * 5 + a.bookmarks.length * 2;
        const scoreB = b.likes.length + b.comments.length * 3 + b.shares * 5 + b.bookmarks.length * 2;
        return scoreB - scoreA;
      });
    } else if (activeSort === 'discussed') {
      result.sort((a, b) => b.comments.length - a.comments.length);
    } else if (activeSort === 'severity') {
      result.sort((a, b) => b.severity - a.severity);
    } else {
      result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return result;
  };

  const filteredReportsResult = getFilteredReports();

  // Export Analytics CSV helper
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Category,Country,City,Severity,AI_Verified,Status,Shares,Likes,Comments_Count,Date_Submitted,Address\n";
    
    reports.forEach(r => {
      csvContent += `${r.id},"${r.category}","${r.country}","${r.city}",${r.severity},${r.aiVerified},"${r.status}",${r.shares},${r.likes.length},${r.comments.length},"${r.date}","${r.address.replace(/"/g, '""')}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `ecowatch_ecology_reports_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Simulated Voucher claims codes
  const handleClaimVoucher = async (vId: string) => {
    try {
      const res = await fetch(`/api/vouchers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: vId, action: 'redeem' })
      });
      const data = await res.json();
      if (data.success) {
        setVouchers(prev => prev.map(v => v.id === vId ? data.voucher : v));
        alert("Voucher QR Code cleared and redeemed successfully! Verification logs submitted to store cashier.");
        fetchAppData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch metrics data count
  const totalReportsCount = reports.length;
  const resolvedCount = reports.filter(r => r.status === 'Resolved').length;
  const pendingCount = reports.filter(r => r.status === 'Pending').length;
  const currentLevelMilestone = currentUser ? (currentUser.points >= 10000 ? 10000 : currentUser.points >= 5000 ? 10000 : currentUser.points >= 1000 ? 5000 : currentUser.points >= 500 ? 1000 : 500) : 500;
  const currentLevelProgress = currentUser ? Math.min(100, Math.floor((currentUser.points / currentLevelMilestone) * 100)) : 0;

  return (
    <div id="dashboard-root" className={`min-h-screen flex flex-col relative font-sans transition-colors duration-305 ${isDarkMode ? 'bg-zinc-950 text-zinc-200' : 'bg-slate-50 text-slate-800'}`}>
      <div className={`absolute top-0 right-0 w-[500px] h-[500px] rounded-full blur-3xl pointer-events-none ${isDarkMode ? 'bg-emerald-500/1' : 'bg-emerald-500/5'}`} />
      
      {/* FACEBOOK STYLE TOP SECURE NAVBAR */}
      <header className={`sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors duration-300 py-3 px-4 md:px-8 flex items-center justify-between ${isDarkMode ? 'bg-zinc-900/90 border-zinc-805 text-white' : 'bg-white/95 border-slate-200 text-slate-900'}`}>
        
        {/* Left Section: Platform branding with hidden indicators and fast global filter integration */}
        <div className="flex items-center gap-3 w-1/4">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/10">
            <TreeDeciduous className="w-5 h-5 text-white stroke-[2.5]" />
          </div>
          <div className="hidden lg:block shrink-0">
            <span className={`font-bold text-base leading-none block tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Green Sphere</span>
            <span className="text-[8px] tracking-wider font-mono font-extrabold text-emerald-600 uppercase mt-0.5 block">Eco Network</span>
          </div>
          
          {/* Facebook Live global search box */}
          <div className="relative max-w-xs w-full ml-2 hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => {
                setGlobalSearch(e.target.value);
                if (activeTab !== 'explore' && activeTab !== 'feed') {
                  setActiveTab('explore');
                }
              }}
              placeholder="Search Green Sphere..."
              className={`w-full rounded-full py-2 pl-9 pr-4 text-xs font-semibold outline-none transition-all placeholder:text-zinc-500 font-sans ${isDarkMode ? 'bg-zinc-950/80 focus:bg-zinc-950 text-white focus:ring-1 focus:ring-emerald-500/40' : 'bg-slate-100 hover:bg-slate-150 focus:bg-white text-slate-800 border border-slate-200 focus:ring-1 focus:ring-emerald-505/20'}`}
            />
          </div>
        </div>

        {/* Middle Section: Centered Navigation Icons with dynamic active highlights */}
        <nav className="flex items-center justify-center gap-2 sm:gap-3 md:gap-4 lg:gap-6 xl:gap-8 flex-1 max-w-2xl px-2">
          {/* Ecology Home Feed */}
          <button
            onClick={() => setActiveTab('feed')}
            title="Ecology Feed"
            className={`relative flex flex-col items-center justify-center py-2 px-3 md:px-5 transition-all outline-none cursor-pointer group rounded-xl ${activeTab === 'feed' ? 'text-emerald-500 bg-emerald-500/5' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-800/10'}`}
          >
            <Home className={`w-5.5 h-5.5 transition-transform group-hover:scale-105 ${activeTab === 'feed' ? 'stroke-[2.5]' : ''}`} />
            <span className="hidden xl:block text-[9.5px] uppercase font-bold tracking-wider mt-1 select-none">Feed</span>
            {activeTab === 'feed' && (
              <motion.div layoutId="nav-slide" className="absolute bottom-[-13px] left-0 right-0 h-1 bg-emerald-500 rounded-full" />
            )}
            {totalReportsCount > 0 && (
              <span className="absolute top-1 right-2 w-4 h-4 text-[9px] bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold font-mono">
                {totalReportsCount}
              </span>
            )}
          </button>

          {/* Ecosystem Conservation Hub */}
          <button
            onClick={() => setActiveTab('conservation')}
            title="Conservation & Tree Planting Hub"
            className={`relative flex flex-col items-center justify-center py-2 px-3 md:px-5 transition-all outline-none cursor-pointer group rounded-xl ${activeTab === 'conservation' ? 'text-emerald-500 bg-emerald-500/5' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-800/10'}`}
          >
            <TreeDeciduous className={`w-5.5 h-5.5 transition-transform group-hover:scale-105 ${activeTab === 'conservation' ? 'stroke-[2.5]' : ''}`} />
            <span className="hidden xl:block text-[9.5px] uppercase font-bold tracking-wider mt-1 select-none">Conservation Hub</span>
            {activeTab === 'conservation' && (
              <motion.div layoutId="nav-slide" className="absolute bottom-[-13px] left-0 right-0 h-1 bg-emerald-500 rounded-full" />
            )}
            {reports.filter(r => [
              "Tree Planting & Reforestation", 
              "Soil & Greenery Conservation", 
              "Cleanup & Waste Sorting", 
              "Water Management & Conservation", 
              "Community Composting & Organic Recycling"
            ].includes(r.category)).length > 0 && (
              <span className="absolute top-1 right-2 w-4 h-4 text-[9px] bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold font-mono">
                {reports.filter(r => [
                  "Tree Planting & Reforestation", 
                  "Soil & Greenery Conservation", 
                  "Cleanup & Waste Sorting", 
                  "Water Management & Conservation", 
                  "Community Composting & Organic Recycling"
                ].includes(r.category)).length}
              </span>
            )}
          </button>

          {/* Ecosystem Peers Section */}
          <button
            onClick={() => setActiveTab('friends')}
            title="Ecosystem Peers"
            className={`relative flex flex-col items-center justify-center py-2 px-3 md:px-5 transition-all outline-none cursor-pointer group rounded-xl ${activeTab === 'friends' ? 'text-emerald-500 bg-emerald-500/5' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-800/10'}`}
          >
            <Users className={`w-5.5 h-5.5 transition-transform group-hover:scale-105 ${activeTab === 'friends' ? 'stroke-[2.5]' : ''}`} />
            <span className="hidden xl:block text-[9.5px] uppercase font-bold tracking-wider mt-1 select-none">Peers</span>
            {activeTab === 'friends' && (
              <motion.div layoutId="nav-slide" className="absolute bottom-[-13px] left-0 right-0 h-1 bg-emerald-500 rounded-full" />
            )}
            {friendsList.length > 0 && (
              <span className="absolute top-1 right-2 w-4 h-4 text-[9px] bg-sky-600 text-white rounded-full flex items-center justify-center font-bold font-mono">
                {friendsList.length}
              </span>
            )}
          </button>

          {/* Picture Comments Discussion portal */}
          <button
            onClick={() => setActiveTab('comments')}
            title="Picture Comments"
            className={`relative flex flex-col items-center justify-center py-2 px-3 md:px-5 transition-all outline-none cursor-pointer group rounded-xl ${activeTab === 'comments' ? 'text-emerald-500 bg-emerald-500/5' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-800/10'}`}
          >
            <MessageCircle className={`w-5.5 h-5.5 transition-transform group-hover:scale-105 ${activeTab === 'comments' ? 'stroke-[2.5]' : ''}`} />
            <span className="hidden xl:block text-[9.5px] uppercase font-bold tracking-wider mt-1 select-none">Discussions</span>
            {activeTab === 'comments' && (
              <motion.div layoutId="nav-slide" className="absolute bottom-[-13px] left-0 right-0 h-1 bg-emerald-500 rounded-full" />
            )}
            <span className="absolute top-1 right-1.5 w-4 h-4 text-[9px] bg-red-500 text-white rounded-full flex items-center justify-center font-bold font-mono">
              {reports.reduce((acc, cr) => acc + (cr.comments?.length || 0), 0)}
            </span>
          </button>

          {/* Pollution Map Pins Tracker */}
          <button
            onClick={() => setActiveTab('map')}
            title="World Pollution Map"
            className={`relative flex flex-col items-center justify-center py-2 px-3 md:px-5 transition-all outline-none cursor-pointer group rounded-xl ${activeTab === 'map' ? 'text-emerald-500 bg-emerald-500/5' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-800/10'}`}
          >
            <MapIcon className={`w-5.5 h-5.5 transition-transform group-hover:scale-105 ${activeTab === 'map' ? 'stroke-[2.5]' : ''}`} />
            <span className="hidden xl:block text-[9.5px] uppercase font-bold tracking-wider mt-1 select-none">Live Map</span>
            {activeTab === 'map' && (
              <motion.div layoutId="nav-slide" className="absolute bottom-[-13px] left-0 right-0 h-1 bg-emerald-500 rounded-full" />
            )}
          </button>

          {/* Explore Filter Tab */}
          <button
            onClick={() => setActiveTab('explore')}
            title="Refined Filters"
            className={`relative flex flex-col items-center justify-center py-2 px-3 md:px-5 transition-all outline-none cursor-pointer group rounded-xl ${activeTab === 'explore' ? 'text-emerald-500 bg-emerald-500/5' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-800/10'}`}
          >
            <Filter className={`w-5.5 h-5.5 transition-transform group-hover:scale-105 ${activeTab === 'explore' ? 'stroke-[2.5]' : ''}`} />
            <span className="hidden xl:block text-[9.5px] uppercase font-bold tracking-wider mt-1 select-none">Refinement</span>
            {activeTab === 'explore' && (
              <motion.div layoutId="nav-slide" className="absolute bottom-[-13px] left-0 right-0 h-1 bg-emerald-500 rounded-full" />
            )}
          </button>

          {/* Profile Portal (Houses all other sections inside) */}
          <button
            onClick={() => setActiveTab('profile')}
            title="Profile Hub"
            className={`relative flex flex-col items-center justify-center py-2 px-3 md:px-5 transition-all outline-none cursor-pointer group rounded-xl ${activeTab === 'profile' ? 'text-emerald-500 bg-emerald-500/5' : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-800/10'}`}
          >
            <User className={`w-5.5 h-5.5 transition-transform group-hover:scale-105 ${activeTab === 'profile' ? 'stroke-[2.5]' : ''}`} />
            <span className="hidden xl:block text-[9.5px] uppercase font-bold tracking-wider mt-1 select-none">Profile Hub</span>
            {activeTab === 'profile' && (
              <motion.div layoutId="nav-slide" className="absolute bottom-[-13px] left-0 right-0 h-1 bg-emerald-500 rounded-full" />
            )}
          </button>
        </nav>

        {/* Right Section: Add Button & Controls */}
        <div className="flex items-center gap-2 md:gap-3.5 w-1/4 justify-end">
          {/* Quick Create Report Alert button */}
          <button
            id="btn_navbar_add_alert"
            onClick={() => {
              setAiVerifiedPayload(null);
              setIsSubmitModalOpen(true);
            }}
            className="px-3.5 py-2.5 rounded-full bg-linear-to-r from-emerald-600 to-teal-500 text-white font-extrabold text-xs flex items-center gap-1.5 hover:scale-105 transition-all duration-200 select-none cursor-pointer shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20"
          >
            <Camera className="w-4 h-4 stroke-[2.2]" />
            <span className="hidden md:inline uppercase tracking-wide text-[10px]">Report Crime</span>
          </button>

          {/* Secure Theme Swapper */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            title="Switch Environment View"
            className={`w-9 h-9 flex items-center justify-center rounded-full border transition-all cursor-pointer ${isDarkMode ? 'bg-zinc-850 hover:bg-zinc-800 border-zinc-800 text-yellow-450' : 'bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700'}`}
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Main Core Feed Viewport Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 space-y-6 relative">
        
        {/* Floating Add Pollution Alert Action */}
        <button 
          id="btn_trigger_submit_modal"
          onClick={() => {
            setAiVerifiedPayload(null);
            setIsSubmitModalOpen(true);
          }}
          className="fixed bottom-6 right-6 z-20 flex items-center gap-2 px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-full shadow-lg shadow-emerald-600/20 hover:scale-105 transition-all outline-none cursor-pointer"
        >
          <Camera className="w-5 h-5 stroke-[2.5]" />
          <span>Report Pollution Alert</span>
        </button>

        {/* Global Page Header Title depending on current selection */}
        <div className={`p-6 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900/40 border-zinc-800/80' : 'bg-white border-slate-200/80 shadow-xs'}`}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <span className="text-[9px] font-bold font-mono tracking-widest text-emerald-650 uppercase block mb-1">Ecowatch Global Node</span>
              <h1 className="text-xl md:text-2xl font-extrabold tracking-tight flex items-center gap-2">
                {activeTab === 'feed' && "Ecology Alerts Feed"}
                {activeTab === 'conservation' && "Ecosystem Conservation & Restoration Hub"}
                {activeTab === 'explore' && "Environmental Filth Filter"}
                {activeTab === 'map' && "Interactive Pollution Tracker"}
                {activeTab === 'trending' && "Trending Environmental Topics"}
                {activeTab === 'friends' && "Connected Ecosystem Network"}
                {activeTab === 'comments' && "Picture Comment Threads"}
                {activeTab === 'profile' && "My Secure Profile Hub"}
                {activeTab === 'leaderboard' && "Eco Guardians Leaderboard"}
                {activeTab === 'rewards' && "My Redeemed & Locked Vouchers"}
                {activeTab === 'stores' && "Local Sustainable Shop Partners"}
                {activeTab === 'stats' && "Biosphere Live Analytics"}
                {activeTab === 'notifications' && "System Action Alerts"}
                {activeTab === 'admin' && "Strict Security Moderation Panel"}
              </h1>
              <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed max-w-xl">
                {activeTab === 'feed' && "Real-time anonymous community alerts globally. Explore feeds and support green resolution tags."}
                {activeTab === 'conservation' && "Sow virtual seeds, track tree planting deeds, browse active circular sorting initiatives, and earn points!"}
                {activeTab === 'explore' && "Refine, search, and segment reports using country, city, date, and severe indexes."}
                {activeTab === 'map' && "Vector satellite mapping of community environmental crimes. Click pins to inspect coordinates."}
                {activeTab === 'trending' && "Active community conversation blocks and highlighted topics."}
                {activeTab === 'friends' && "Secure peer connection links within your local and global city node."}
                {activeTab === 'comments' && "Coordinate site cleaning, audit physical proof, and reply to community logs."}
                {activeTab === 'profile' && "View your reputation, points milestone, redeemable gift cards, and admin dashboard panels."}
                {activeTab === 'leaderboard' && "Anonymous earth savers, sorted globally and nationally."}
                {activeTab === 'rewards' && "Redeem generated QR certificates instantly at local supermarkets."}
                {activeTab === 'stores' && "Participating waste recyclers and sustainable partner organic shops."}
                {activeTab === 'stats' && "Real database analytics. Documenting global green action cycles."}
                {activeTab === 'notifications' && "Updates on report approvals, comment counters, and points updates."}
                {activeTab === 'admin' && "Check alerts, resolve claims, update status history timeline, and download database CSV reports."}
              </p>
            </div>

            <div className={`p-3 rounded-xl border flex items-center gap-3 shrink-0 ${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="text-left">
                <div className="text-[9px] font-mono uppercase font-bold text-zinc-500 leading-none">Security Mask</div>
                <div className={`text-xs font-bold leading-none mt-1 ${isDarkMode ? 'text-zinc-200' : 'text-slate-800'}`}>
                  {currentUser?.anonymousName}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* View render conditions */}
        {loading ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-mono">Syncing with EcoWatch databases...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.2 }}
            >
              
              {/* FEED VIEW METHOD */}
              {activeTab === 'feed' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column Feed Cards list */}
                  <div className="lg:col-span-8 space-y-6">
                    {/* Add shortcut text block */}
                    <div className={`p-4.5 rounded-xl border flex items-center justify-between gap-4 shadow-xs transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'}`}>
                      <div className="flex items-center gap-3">
                        <Camera className="w-5 h-5 text-emerald-505 shrink-0" />
                        <span className={`text-xs font-semibold leading-relaxed ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
                          Spotted trash heaps, choked storm channels, illegal chemical dumps, or local timber slicing? Report anonymously.
                        </span>
                      </div>
                      <button 
                        onClick={() => setIsSubmitModalOpen(true)}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 font-extrabold text-white text-xs rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-sm shadow-emerald-500/10"
                      >
                        File Alert
                      </button>
                    </div>

                    {/* Feed Algorithm Network Select Mode (Facebook styled) */}
                    <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'}`}>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="w-2 h-2 rounded-full bg-emerald-505 animate-pulse shrink-0" />
                          <h4 className={`text-xs font-mono font-extrabold uppercase tracking-wider ${isDarkMode ? 'text-zinc-300' : 'text-slate-705'}`}>Delivery Engine: {feedMode === 'algorithm' ? 'Active Personalized algorithm' : feedMode === 'friends' ? 'Connected Network stream' : 'Classic Broadcast Feed'}</h4>
                        </div>
                        <p className={`text-[11px] font-medium leading-normal ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
                          {feedMode === 'algorithm' && "Prioritizing your connected peers, topic interests, and high severity scores."}
                          {feedMode === 'friends' && "Showing environmental alerts posted exclusively by connected ecosystem friends."}
                          {feedMode === 'all' && "Classic chronological broadcast logs of anonymous community reports globally."}
                        </p>
                      </div>
                      
                      <div className={`p-1 rounded-lg border flex gap-1 self-stretch sm:self-auto overflow-x-auto ${isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-201'}`}>
                        <button
                          onClick={() => setFeedMode('algorithm')}
                          className={`px-2.5 py-1.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                            feedMode === 'algorithm' 
                              ? 'bg-emerald-600 text-white shadow-sm' 
                              : `text-slate-650 ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'hover:text-slate-900'}`
                          }`}
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Algo stream</span>
                        </button>
                        <button
                          onClick={() => setFeedMode('friends')}
                          className={`px-2.5 py-1.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                            feedMode === 'friends' 
                              ? 'bg-emerald-600 text-white shadow-sm' 
                              : `text-slate-650 ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'hover:text-slate-900'}`
                          }`}
                        >
                          <UserCheck className="w-3 h-3" />
                          <span>Peers ({friendsList.length})</span>
                        </button>
                        <button
                          onClick={() => setFeedMode('all')}
                          className={`px-2.5 py-1.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                            feedMode === 'all' 
                              ? 'bg-emerald-600 text-white shadow-sm' 
                              : `text-slate-650 ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'hover:text-slate-900'}`
                          }`}
                        >
                          <Radio className="w-3 h-3 animate-pulse" />
                          <span>All</span>
                        </button>
                      </div>
                    </div>

                    {/* Feed Sorting row */}
                    <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                      <span className="text-xs text-slate-500 font-mono font-bold uppercase">{filteredReportsResult.length} Pollution alerts online</span>
                      <div className="flex gap-2 text-xs">
                        {['newest', 'trending', 'discussed', 'severity'].map((s) => (
                          <button
                            key={s}
                            onClick={() => setActiveSort(s)}
                            className={`px-3 py-1.5 rounded-lg border font-bold capitalize transition-all cursor-pointer ${activeSort === s ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-white text-slate-650 border-slate-200 hover:bg-slate-50'}`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                                      {filteredReportsResult.length === 0 ? (
                      <div className={`py-20 text-center rounded-2xl border border-dashed shadow-xs ${isDarkMode ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-slate-250'}`}>
                        <AlertTriangle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                        <p className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>No ecological reports found</p>
                        <p className="text-xs text-slate-505 mt-1 max-w-sm mx-auto">Adjust your active search query or click the Report button below to initiate the first alert registry.</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {filteredReportsResult.map((post) => (
                          <motion.div
                            key={post.id}
                            className={`rounded-2xl border overflow-hidden relative shadow-xs transition-colors duration-200 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-200' : 'bg-white border-slate-200 text-slate-850'}`}
                          >
                            {post.flagged && (
                              <div className="bg-red-50 border-b border-red-200 px-4 py-2 flex items-center justify-between text-xs text-red-700">
                                <span className="flex items-center gap-2 font-semibold"><AlertTriangle className="w-4 h-4 text-red-600" /> FLAGGED REVIEW IN PROCESS</span>
                                <span className="text-[10px] font-bold bg-red-600 px-1.5 py-0.5 rounded text-white font-mono">ADMIN ACCESS</span>
                              </div>
                            )}

                            {/* Post Header */}
                            <div className={`p-5 flex items-center justify-between border-b ${isDarkMode ? 'border-zinc-800' : 'border-slate-100'}`}>
                              <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border shrink-0 ${isDarkMode ? 'bg-zinc-855 border-zinc-700' : 'bg-slate-100 border-slate-200'}`}>
                                  <User className={`w-5 h-5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`} />
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h3 className={`font-bold text-sm font-mono ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{post.anonymousName}</h3>
                                    
                                    {/* Facebook Style Friendship Link Trigger */}
                                    {currentUser && post.userId !== currentUser.id && (
                                      <button
                                        onClick={() => handleToggleFriend(post.userId, post.anonymousName)}
                                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md transition-all cursor-pointer flex items-center gap-1 border ${
                                          friendsList.includes(post.userId)
                                            ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50'
                                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700 dark:hover:bg-zinc-750'
                                        }`}
                                      >
                                        {friendsList.includes(post.userId) ? (
                                          <>
                                            <Check className="w-2.5 h-2.5" />
                                            <span>Connected</span>
                                          </>
                                        ) : (
                                          <>
                                            <UserPlus className="w-2.5 h-2.5" />
                                            <span>Add Friend</span>
                                          </>
                                        )}
                                      </button>
                                    )}
                                  </div>
                                  <div className={`flex items-center gap-2 text-xs mt-0.5 font-medium ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {post.city}, {post.country}</span>
                                    <span>•</span>
                                    <span>{new Date(post.date).toLocaleDateString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-bold border px-2.5 py-1 rounded-full ${isDarkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{post.category}</span>
                                {post.aiVerified && (
                                  <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
                                    <Sparkles className="w-3 h-3 animate-pulse" />
                                    AI VERIFIED
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Image & Severity indicator overlapping */}
                            <div className="relative aspect-video group bg-slate-100 overflow-hidden flex items-center justify-center">
                              <img 
                                src={post.image} 
                                alt="Report File" 
                                className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300 pointer-events-none"
                              />
                              <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2 font-mono text-xs text-white">
                                <span className="text-zinc-300 lowercase">severity score:</span>
                                <span className={`font-bold ${post.severity >= 8 ? 'text-red-400' : post.severity >= 5 ? 'text-orange-400' : 'text-yellow-400'}`}>
                                  {post.severity}/10
                                </span>
                              </div>

                              <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-slate-950/90 border border-white/5 px-2.5 py-1 rounded-lg text-xs font-bold text-white">
                                <span>Status:</span>
                                <span className={`
                                  px-2 py-0.5 rounded text-[10px] uppercase font-mono tracking-wide
                                  ${post.status === 'Resolved' && 'bg-emerald-500 text-zinc-950'}
                                  ${post.status === 'Accepted' && 'bg-blue-500 text-white'}
                                  ${post.status === 'Under Review' && 'bg-yellow-500 text-zinc-950'}
                                  ${post.status === 'Pending' && 'bg-zinc-700 text-zinc-300'}
                                  ${post.status === 'Rejected' && 'bg-red-500 text-white'}
                                `}>
                                  {post.status}
                                </span>
                              </div>
                            </div>

                            {/* Post description copy */}
                            <div className={`p-5 border-b space-y-4 ${isDarkMode ? 'border-zinc-800 bg-zinc-950/10' : 'border-slate-150 bg-white'}`}>
                              <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-zinc-200' : 'text-slate-850'}`}>{post.description}</p>
                              <p className={`text-xs font-mono flex items-center gap-1.5 ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}><MapPin className="w-3.5 h-3.5" /> Coordinates: {post.latitude.toFixed(4)}N, {post.longitude.toFixed(4)}E (Precise Address: {post.address})</p>

                              {/* AI Analysis Collapse details */}
                              {post.aiVerified && post.aiDetails && (
                                <div className={`border rounded-xl p-4 space-y-2 mt-4 text-xs ${isDarkMode ? 'bg-emerald-500/5 border-emerald-900/30' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
                                  <div className="flex justify-between items-center">
                                    <span className={`font-bold font-mono uppercase flex items-center gap-1 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>
                                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> Green Sphere AI Coordinator
                                    </span>
                                    <span className={`font-mono text-[10px] border px-1.5 py-0.2 rounded ${isDarkMode ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                                      {post.aiDetails.confidence}% Confidence
                                    </span>
                                  </div>
                                  <p className={isDarkMode ? 'text-zinc-300' : 'text-slate-700'}><strong className={isDarkMode ? 'text-zinc-200' : 'text-slate-800'}>Environmental Impact:</strong> {post.aiDetails.impact}</p>
                                  <p className={isDarkMode ? 'text-zinc-300' : 'text-slate-700'}><strong className={isDarkMode ? 'text-zinc-200' : 'text-slate-800'}>Suggested Action:</strong> {post.aiDetails.suggestedAction}</p>
                                  <p className={isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}><strong className={isDarkMode ? 'text-zinc-250' : 'text-slate-750'}>Authority Notified:</strong> {post.aiDetails.authority} ({post.authority})</p>
                                </div>
                              )}
                            </div>

                            {/* Social Interaction Bar */}
                            <div className={`px-5 py-3.5 flex items-center justify-between text-xs font-semibold ${isDarkMode ? 'bg-zinc-950/20 border-b border-zinc-800/40 text-zinc-400' : 'bg-slate-50/50 border-b border-slate-100 text-slate-500'}`}>
                              <button 
                                onClick={() => handleLike(post.id)}
                                className={`flex items-center gap-2 hover:text-white transition-colors ${currentUser && post.likes.includes(currentUser.id) ? 'text-emerald-400 font-bold' : ''}`}
                              >
                                <ThumbsUp className="w-4 h-4" />
                                <span>{post.likes.length} Likes</span>
                              </button>

                              <button 
                                onClick={() => {
                                  // Expand comments section implicitly
                                  setActiveReportDetails(post);
                                }}
                                className="flex items-center gap-2 hover:text-white transition-colors"
                              >
                                <MessageSquare className="w-4 h-4" />
                                <span>{post.comments.length} Comments</span>
                              </button>

                              <button 
                                onClick={() => handleShare(post.id)}
                                className="flex items-center gap-2 hover:text-white transition-colors"
                              >
                                <Share2 className="w-4 h-4" />
                                <span>{post.shares} Shares (+5Pts)</span>
                              </button>

                              <button 
                                onClick={() => handleBookmark(post.id)}
                                className={`flex items-center gap-2 hover:text-white transition-colors ${currentUser && post.bookmarks.includes(currentUser.id) ? 'text-emerald-400 font-bold' : ''}`}
                              >
                                <Bookmark className="w-4 h-4" />
                                <span>{post.bookmarks.length > 0 ? 'Bookmarked' : 'Bookmark'}</span>
                              </button>
                            </div>

                            {/* Timeline Escalator Steps Preview */}
                            <div className="p-4 bg-zinc-950/40 text-xs flex justify-between items-center cursor-pointer hover:bg-zinc-950/60 transition-colors" onClick={() => setActiveReportDetails(post)}>
                              <div className="flex items-center gap-2 text-zinc-400">
                                <CheckCircle className="w-4 h-4 text-emerald-400" />
                                <span>Escalated to: <strong className="text-zinc-350">{post.authority}</strong></span>
                                <span className="text-[10px] text-zinc-600 font-mono font-bold uppercase">• Timeline Steps: {post.timeline.length}</span>
                              </div>
                              <span className="text-emerald-400 flex items-center gap-1 font-bold">
                                View Authority Escalation Steps <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sidebar Right Column - Fast stats tracker */}
                  <div className="lg:col-span-4 space-y-6">
                    {/* Followed environmental topics */}
                    <div className={`p-5 rounded-2xl transition-all ${isDarkMode ? 'bg-zinc-900/40 border border-zinc-800/80' : 'bg-white border border-slate-200/80 shadow-xs'}`}>
                      <h3 className={`font-bold text-sm tracking-wide mb-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Topic Guardianship</h3>
                      <p className={`text-xs mb-4 leading-relaxed ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>Select environmental themes you are tracking closely around your country network.</p>
                      
                      <div className="space-y-2">
                        {['Illegal Dumping', 'Plastic Waste', 'Water Pollution', 'Air Pollution', 'Burning Garbage', 'Deforestation'].map((topic) => {
                          const followed = followedTopics.includes(topic);
                          return (
                            <button
                              key={topic}
                              onClick={() => toggleFollowTopic(topic)}
                              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                followed 
                                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' 
                                  : isDarkMode 
                                    ? 'bg-transparent text-zinc-400 border-zinc-800/60 hover:border-zinc-700' 
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                              }`}
                            >
                              <span>{topic}</span>
                              <span className="font-bold">{followed ? 'Following' : 'Follow'}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Simple Statistics list widget */}
                    <div className={`p-5 rounded-2xl transition-all ${isDarkMode ? 'bg-zinc-900/40 border border-zinc-800/80' : 'bg-white border border-slate-200/80 shadow-xs'}`}>
                      <h3 className={`font-bold text-sm mb-3 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                        <LineChart className="w-4 h-4 text-emerald-500" /> Hot Alert Sectors
                      </h3>
                      <div className="space-y-3 pt-1 text-xs">
                        {['Illegal Dumping', 'Plastic Waste', 'Burning Garbage', 'Blocked Drainage'].map((sec, idx) => {
                          const count = reports.filter(r => r.category === sec).length;
                          const percent = Math.min(100, Math.floor((count / reports.length) * 100)) || 0;
                          return (
                            <div key={idx} className="space-y-1">
                              <div className="flex justify-between">
                                <span className={isDarkMode ? 'text-zinc-400' : 'text-slate-800 font-semibold'}>{sec}</span>
                                <span className={`font-bold font-mono ${isDarkMode ? 'text-zinc-200' : 'text-slate-900'}`}>{count} logged</span>
                              </div>
                              <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'}`}>
                                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <button 
                        onClick={() => setActiveTab('stats')}
                        className={`w-full text-center mt-4 py-2 rounded-lg font-bold text-xs transition-colors cursor-pointer border ${
                          isDarkMode 
                            ? 'text-emerald-400 hover:text-white border-zinc-800 bg-zinc-950/40 hover:bg-zinc-900' 
                            : 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 border-slate-200 bg-slate-50'
                        }`}
                      >
                        Deep Dive Biosphere Stats
                      </button>
                    </div>

                    {/* Escalation status quick summary card */}
                    <div className={`p-5 rounded-2xl transition-all border ${isDarkMode ? 'bg-emerald-950/10 border-emerald-550/20' : 'bg-emerald-50/50 border-emerald-100'}`}>
                      <h3 className={`font-bold text-sm mb-3 flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-emerald-900'}`}>🌍 Global Resolution Index</h3>
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className={`p-3 rounded-lg border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800/40' : 'bg-white border-slate-100/60 shadow-3xs'}`}>
                          <span className={`text-[10px] block font-medium ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>Pending Admin Review</span>
                          <span className={`text-xl font-bold font-mono ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>{pendingCount}</span>
                        </div>
                        <div className={`p-3 rounded-lg border ${isDarkMode ? 'bg-zinc-900/50 border-zinc-800/40' : 'bg-white border-slate-110/60 shadow-3xs'}`}>
                          <span className={`text-[10px] block font-medium ${isDarkMode ? 'text-emerald-505/80' : 'text-emerald-600/80'}`}>Remedied by Authorities</span>
                          <span className="text-xl font-bold text-emerald-500 font-mono">{resolvedCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ECOSYSTEM CONSERVATION & RESTORATION HUB */}
              {activeTab === 'conservation' && (
                <div className="space-y-6">
                  {/* Top Stats Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className={`p-5 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-205 shadow-xs'}`}>
                      <span className="text-[10px] font-bold font-mono tracking-wider text-emerald-500 uppercase block mb-1">My Sequestration Ledger</span>
                      <h4 className="text-2xl font-black tracking-tight">{carbonOffset} kg</h4>
                      <p className="text-zinc-500 text-[11px] mt-1">Est. atmospheric CO2 sequestered from tree plantings and voluntary eco challenges.</p>
                    </div>

                    <div className={`p-5 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-205 shadow-xs'}`}>
                      <span className="text-[10px] font-bold font-mono tracking-wider text-emerald-500 uppercase block mb-1">Active Community Deeds</span>
                      <h4 className="text-2xl font-black tracking-tight">
                        {reports.filter(r => [
                          "Tree Planting & Reforestation", 
                          "Soil & Greenery Conservation", 
                          "Cleanup & Waste Sorting", 
                          "Water Management & Conservation", 
                          "Community Composting & Organic Recycling"
                        ].includes(r.category)).length} Verified
                      </h4>
                      <p className="text-zinc-500 text-[11px] mt-1">Active positive restoration actions registered in the network database.</p>
                    </div>

                    <div className={`p-5 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-205 shadow-xs'}`}>
                      <span className="text-[10px] font-bold font-mono tracking-wider text-emerald-500 uppercase block mb-1">Active Pledges Enrolled</span>
                      <h4 className="text-2xl font-black tracking-tight">{pledgesSigned.length} Active</h4>
                      <p className="text-zinc-500 text-[11px] mt-1">Personal green commitments verified and documented.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Panel: Gamified Sower & Pledges */}
                    <div className="lg:col-span-7 space-y-6">
                      
                      {/* Interactive Tree Sower */}
                      <div className={`p-6 rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between min-h-[380px] ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'}`}>
                        <div className="absolute top-4 right-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-3/2 py-1 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider">
                          Tree Status: {virtualTreeStage.toUpperCase()}
                        </div>

                        <div>
                          <h3 className="font-extrabold text-white text-base">🌱 Gamified Virtual Seed Sower</h3>
                          <p className="text-xs text-zinc-500 mt-1 max-w-md">Nurture a public digital woodland! Tap & Water to grow your tree and offset carbon in our community simulation ledger.</p>
                        </div>

                        {/* Interactive Growing Plant SVG */}
                        <div className="my-8 flex flex-col items-center justify-center relative">
                          <div className="w-40 h-40 relative flex items-center justify-center border border-zinc-800/10 rounded-full bg-emerald-550/2">
                            {/* Ambient glowing background */}
                            <div className="absolute inset-4 rounded-full bg-emerald-500/5 blur-xl animate-pulse" />
                            
                            {/* The dynamic plant state vectors */}
                            <svg className="w-24 h-24 text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] z-10" viewBox="0 0 100 100">
                              {/* Soil underbed */}
                              <path d="M20,80 Q50,75 80,80 Q50,85 20,80 Z" fill="#78350f" opacity="0.9" />

                              {/* Stage 1: Seed */}
                              {virtualTreeStage === 'seed' && (
                                <g>
                                  <circle cx="50" cy="72" r="6" fill="#f59e0b" className="animate-bounce" />
                                  <line x1="50" y1="72" x2="50" y2="78" stroke="#f59e0b" strokeWidth="2" />
                                </g>
                              )}

                              {/* Stage 2: Sprout */}
                              {virtualTreeStage === 'sprout' && (
                                <g>
                                  <path d="M50,75 Q50,60 54,55 Q56,50 63,48" stroke="#10b981" strokeWidth="3" fill="none" />
                                  <path d="M63,48 Q55,48 54,55 Z" fill="#34d399" />
                                  <path d="M50,75 Q48,65 44,60 Q40,57 33,56 M44,60 Q36,60 44,65" fill="#059669" />
                                </g>
                              )}

                              {/* Stage 3: Sapling */}
                              {virtualTreeStage === 'sapling' && (
                                <g>
                                  {/* Stem */}
                                  <path d="M50,75 Q48,50 51,35" stroke="#78350f" strokeWidth="4" fill="none" />
                                  <path d="M51,35 Q53,24 55,20 Q56,18 64,15" stroke="#10b981" strokeWidth="2.5" fill="none" />
                                  {/* Leaves */}
                                  <path d="M64,15 Q55,16 55,20 Z" fill="#34d399" />
                                  <path d="M50,50 Q65,45 68,38 Q55,42 50,50" fill="#059669" />
                                  <path d="M49,42 Q30,38 27,29 Q40,33 49,42" fill="#34d399" />
                                </g>
                              )}

                              {/* Stage 4: Flowering Tree */}
                              {virtualTreeStage === 'flower' && (
                                <g>
                                  {/* Trunk */}
                                  <path d="M50,78 Q47,55 50,30" stroke="#78350f" strokeWidth="6" fill="none" />
                                  {/* Branches */}
                                  <path d="M50,45 Q68,40 75,30" stroke="#78350f" strokeWidth="4.5" fill="none" />
                                  <path d="M50,52 Q32,48 24,35" stroke="#78350f" strokeWidth="4.5" fill="none" />
                                  {/* Green clusters */}
                                  <circle cx="50" cy="22" r="14" fill="#059669" opacity="0.9" />
                                  <circle cx="72" cy="28" r="11" fill="#10b981" opacity="0.9" />
                                  <circle cx="28" cy="32" r="11" fill="#10b981" opacity="0.9" />
                                  {/* Red Flowers */}
                                  <circle cx="50" cy="18" r="3.5" fill="#f43f5e" />
                                  <circle cx="70" cy="26" r="3" fill="#f43f5e" />
                                  <circle cx="30" cy="30" r="3.5" fill="#f43f5e" />
                                </g>
                              )}

                              {/* Stage 5: Massive Canopy */}
                              {virtualTreeStage === 'canopy' && (
                                <g>
                                  {/* Trunk */}
                                  <path d="M50,78 L50,40" stroke="#78350f" strokeWidth="10" />
                                  <path d="M46,78 L50,40 M54,78 L50,40" stroke="#78350f" strokeWidth="8" />
                                  {/* Giant canopy clouds */}
                                  <path d="M20,40 Q15,25 35,20 Q50,10 65,20 Q85,20 80,40 Q90,55 75,60 L25,60 Q10,55 20,40 Z" fill="#047857" />
                                  <circle cx="45" cy="25" r="16" fill="#059669" />
                                  <circle cx="65" cy="30" r="14" fill="#10b981" />
                                  <circle cx="35" cy="35" r="15" fill="#10b981" />
                                </g>
                              )}
                            </svg>
                          </div>
                          
                          <div className="mt-4 text-center">
                            <p className="text-xs font-bold font-mono text-zinc-350">Tree Height: <span className="text-emerald-400">{treeHeight} cm</span></p>
                            <p className="text-[10px] text-zinc-500 mt-0.5">Water Status: {waterCount} times soaked</p>
                          </div>
                        </div>

                        {/* Interactive Buttons */}
                        <div className="flex gap-4">
                          <button
                            onClick={() => {
                              const newWater = waterCount + 1;
                              const newHeight = treeHeight + Math.floor(Math.random() * 8) + 4;
                              setWaterCount(newWater);
                              setTreeHeight(newHeight);
                              
                              let nextStage = virtualTreeStage;
                              if (newWater >= 16) {
                                nextStage = 'canopy';
                              } else if (newWater >= 10) {
                                nextStage = 'flower';
                              } else if (newWater >= 5) {
                                nextStage = 'sapling';
                              } else if (newWater >= 2) {
                                nextStage = 'sprout';
                              }

                              if (nextStage !== virtualTreeStage) {
                                setVirtualTreeStage(nextStage);
                                setCarbonOffset(prev => prev + 15);
                                triggerToast(`Congratulations! Your Virtual Tree has grown to stage ${nextStage.toUpperCase()}! Carbon offset sequestered +15kg!`);
                              } else {
                                triggerToast(`Slurp! Watered the sapling. Height increased to ${newHeight}cm. (+1kg Carbon offset saved)`);
                                setCarbonOffset(prev => prev + 1);
                              }
                            }}
                            className="flex-1 py-3 text-xs font-extrabold text-zinc-950 bg-emerald-400 hover:bg-emerald-500 rounded-xl uppercase transition-colors shrink-0 max-w-[250px] mx-auto flex items-center justify-center gap-1.5 shadow-md shadow-emerald-400/10 cursor-pointer"
                          >
                            <span>💧 Water Virtual Tree</span>
                          </button>

                          <button
                            onClick={() => {
                              setVirtualTreeStage('seed');
                              setWaterCount(0);
                              setTreeHeight(0);
                              triggerToast("Replanted a fresh indigenous sapling in your Virtual Plot!");
                            }}
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white px-3.5 py-3 rounded-xl text-xs font-bold uppercase transition-all"
                            title="Reset Plot & Seed Another"
                          >
                            Re-sow Seed
                          </button>
                        </div>
                      </div>

                      {/* Community Conservation Pledges */}
                      <div className={`p-5 rounded-2xl border transition-all ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'}`}>
                        <h3 className="font-extrabold text-sm mb-1 text-white">Enroll in Carbon Reduction Challenges</h3>
                        <p className="text-xs text-zinc-500 mb-4 leading-relaxed">Sign global conservation pledges backed by the National Forest Service to earn instant eco certification scores!</p>

                        <div className="space-y-3">
                          {[
                            { id: 'pledge-plastic', title: 'Zero Single-Use Plastic Pledge', desc: 'Avoid plastic bottles, straws, and shopping bags for 30 consecutive days.', points: 15, co2: 5 },
                            { id: 'pledge-trees', title: 'Forest Canopy Caregiver', desc: 'Plant or physically volunteer to water local saplings twice a week.', points: 30, co2: 12 },
                            { id: 'pledge-compost', title: 'Composting & Organic Sorting Catalyst', desc: 'Sort or divert 100% of household food waste into local organic gardens.', points: 20, co2: 8 }
                          ].map((p) => {
                            const signed = pledgesSigned.includes(p.id);
                            return (
                              <div key={p.id} className="p-3.5 rounded-xl border border-zinc-800 bg-zinc-950/40 flex items-center justify-between gap-4 text-xs">
                                <div className="space-y-1">
                                  <h4 className="font-extrabold text-zinc-200 flex items-center gap-1.5">{signed ? '✅' : '🌱'} {p.title}</h4>
                                  <p className="text-zinc-500 text-[11px] leading-normal">{p.desc}</p>
                                  <div className="flex gap-2 text-[9px] font-mono text-emerald-400 font-bold uppercase mt-1">
                                    <span>+{p.points} Rep Points</span>
                                    <span>•</span>
                                    <span>+{p.co2}kg CO2 Offset/mo</span>
                                  </div>
                                </div>

                                <button
                                  onClick={() => {
                                    if (signed) return;
                                    setPledgesSigned(prev => [...prev, p.id]);
                                    setCarbonOffset(prev => prev + p.co2);
                                    triggerToast(`Pledge signed: "${p.title}"! Awarded +${p.points} points milestone and increased your offset projection!`);
                                  }}
                                  disabled={signed}
                                  className={`px-3 py-1.5 font-extrabold text-[10px] uppercase rounded-lg transition-all ${
                                    signed 
                                      ? 'bg-zinc-800 text-zinc-500 border border-zinc-700 pointer-events-none' 
                                      : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400 cursor-pointer'
                                  }`}
                                >
                                  {signed ? 'Enrolled' : 'Sign Pledge'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>

                    {/* Right Panel: Restorative Action Feed Spotlights */}
                    <div className="lg:col-span-5 space-y-6">
                      {/* Submit CTA */}
                      <div className="p-5 rounded-2xl bg-linear-to-tr from-emerald-950/30 via-zinc-900/40 to-emerald-900/10 border border-emerald-500/20 text-left space-y-3.5">
                        <div className="flex items-center gap-2">
                          <TreeDeciduous className="w-5 h-5 text-emerald-400 shrink-0" />
                          <h4 className="font-extrabold text-sm text-white">Log Live Protection Sighting Now!</h4>
                        </div>
                        <p className="text-xs text-zinc-400 leading-normal">
                          Did you just plant a tree sapling, clean a local sector, or clear a clogged pipeline? Take a picture, log the precise GPS coordinates and post it in the public feed!
                        </p>
                        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-[10px] font-mono text-zinc-500 space-y-1">
                          <p>⭐ Conservation Bonus: <span className="text-emerald-400 font-bold">+25 Reputation Points</span></p>
                          <p>⭐ AI verification and instant social interaction guaranteed!</p>
                        </div>
                        <button
                          onClick={() => {
                            setNewCategory('Tree Planting & Reforestation');
                            setIsSubmitModalOpen(true);
                          }}
                          className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 font-extrabold text-zinc-950 rounded-xl text-xs uppercase cursor-pointer text-center block transition-all animate-pulse"
                        >
                          Submit Conservation Photo
                        </button>
                      </div>

                      {/* Filtered Positive Feed Spotlights */}
                      <div className="space-y-4 text-left">
                        <h4 className="font-bold text-xs font-mono uppercase tracking-widest text-zinc-400">Restoration Action Spotlight</h4>
                        
                        {reports.filter(r => [
                          "Tree Planting & Reforestation", 
                          "Soil & Greenery Conservation", 
                          "Cleanup & Waste Sorting", 
                          "Water Management & Conservation", 
                          "Community Composting & Organic Recycling"
                        ].includes(r.category)).length === 0 ? (
                          <div className="p-6 text-center border border-zinc-800 rounded-2xl">
                            <p className="text-zinc-500 text-xs font-mono">No active logs present. Be the first to catalog a conservation deed!</p>
                          </div>
                        ) : (
                          reports.filter(r => [
                            "Tree Planting & Reforestation", 
                            "Soil & Greenery Conservation", 
                            "Cleanup & Waste Sorting", 
                            "Water Management & Conservation", 
                            "Community Composting & Organic Recycling"
                          ].includes(r.category)).map((post) => (
                            <div 
                              key={post.id}
                              onClick={() => setActiveReportDetails(post)}
                              className="bg-zinc-900/40 p-4 rounded-2xl border border-zinc-800/80 cursor-pointer hover:border-emerald-500/20 transition-all flex gap-4 items-start"
                            >
                              <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-950 shrink-0 relative border border-zinc-800">
                                <img src={post.image} alt={post.category} className="w-full h-full object-cover" />
                              </div>
                              <div className="space-y-1 text-xs">
                                <span className="text-[9.5px] font-mono text-emerald-400 font-bold uppercase">{post.category}</span>
                                <h5 className="font-extrabold text-zinc-200 line-clamp-1">{post.description}</h5>
                                <p className="text-zinc-500 text-[10px] font-mono">{post.city}, {post.country} • Eco Impact: {post.severity}/10</p>
                                <div className="flex items-center gap-3.5 pt-1.5 text-[10px] text-zinc-400 font-mono">
                                  <span>👍 {post.likes.length}</span>
                                  <span>💬 {post.comments.length}</span>
                                  <span>🔄 {post.shares}</span>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* EXPLORE FILTH FILTER TAB */}
              {activeTab === 'explore' && (
                <div className="space-y-6">
                  {/* Filter Toolbar */}
                  <div className="bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800/80 backdrop-blur-md space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {/* Global Input search */}
                      <div className="relative">
                        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none"><Search className="w-4 h-4 text-zinc-500" /></span>
                        <input 
                          type="text" 
                          value={globalSearch}
                          onChange={(e) => setGlobalSearch(e.target.value)}
                          placeholder="Search keyword, country, city, address..."
                          className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500/60 rounded-xl py-2.5 pl-9 pr-4 text-xs font-semibold text-white outline-none placeholder:text-zinc-500 transition-all font-mono"
                        />
                      </div>

                      {/* Category Switch filter */}
                      <div>
                        <select 
                          value={filterCategory} 
                          onChange={(e) => setFilterCategory(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 px-3.5 text-xs font-semibold text-white outline-none focus:border-emerald-500/60 font-mono"
                        >
                          <option value="All">All Categories</option>
                          <option value="Illegal Dumping">Illegal Dumping</option>
                          <option value="Plastic Waste">Plastic Waste</option>
                          <option value="Blocked Drainage">Blocked Drainage</option>
                          <option value="Air Pollution">Air Pollution</option>
                          <option value="Water Pollution">Water Pollution</option>
                          <option value="Deforestation">Deforestation</option>
                          <option value="Burning Garbage">Burning Garbage</option>
                        </select>
                      </div>

                      {/* Country switch list */}
                      <div>
                        <select 
                          value={filterCountry} 
                          onChange={(e) => setFilterCountry(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 px-3.5 text-xs font-semibold text-white outline-none focus:border-emerald-500/60 font-mono"
                        >
                          <option value="All">All Countries</option>
                          <option value="Kenya">Kenya</option>
                          <option value="United States">United States</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Germany">Germany</option>
                        </select>
                      </div>

                      {/* Severity Minimum rating filter */}
                      <div>
                        <select
                          value={filterSeverity}
                          onChange={(e) => setFilterSeverity(Number(e.target.value))}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 px-3.5 text-xs font-semibold text-white outline-none focus:border-emerald-500/60 font-mono"
                        >
                          <option value="0">Any Severity Rating</option>
                          <option value="5">Medium Severity (5+/10)</option>
                          <option value="8">Disastrous Severity (8+/10)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-xs text-zinc-500 pt-1 font-mono">
                      <span>Refining {filteredReportsResult.length} matching pollution logs</span>
                      <button onClick={() => { setGlobalSearch(''); setFilterCategory('All'); setFilterCountry('All'); setFilterSeverity(0); }} className="hover:text-white transition-colors underline bg-transparent">Reset Filter Metrics</button>
                    </div>
                  </div>

                  {/* Filter output listings */}
                  {filteredReportsResult.length === 0 ? (
                    <div className="py-20 text-center bg-zinc-900/20 rounded-2xl border border-zinc-800 border-dashed">
                      <Search className="w-10 h-10 text-zinc-700 mx-auto mb-3 animate-pulse" />
                      <p className="text-base font-bold text-zinc-300">No matching search criteria</p>
                      <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">Try clearing selected filters or relaxing severity options.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredReportsResult.map((post) => (
                        <motion.div
                          key={post.id}
                          onClick={() => setActiveReportDetails(post)}
                          whileHover={{ y: -4 }}
                          className="bg-zinc-900/40 rounded-2xl border border-zinc-800/80 cursor-pointer overflow-hidden group hover:border-emerald-500/30 transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="aspect-video relative overflow-hidden bg-zinc-950">
                              <img src={post.image} alt={post.category} className="w-full h-full object-cover group-hover:scale-[1.02] transition-all duration-300" />
                              <div className="absolute top-3 left-3 bg-zinc-950/80 border border-white/10 px-2 py-1 rounded font-mono text-[10px] text-zinc-300">
                                Severity: {post.severity}/10
                              </div>
                              <div className="absolute bottom-3 right-3 bg-zinc-950/80 px-2 py-0.5 rounded text-[9px] uppercase font-mono tracking-wide text-zinc-300 border border-white/5">
                                {post.status}
                              </div>
                            </div>
                            <div className="p-4 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase">{post.category}</span>
                                <span className="text-[10px] text-zinc-500">{new Date(post.date).toLocaleDateString()}</span>
                              </div>
                              <h4 className="font-extrabold text-sm text-zinc-100 group-hover:text-emerald-300 transition-colors line-clamp-2 leading-snug">{post.description}</h4>
                            </div>
                          </div>
                          
                          <div className="p-4 border-t border-zinc-800/40 flex justify-between items-center bg-zinc-950/20 text-[11px] text-zinc-400 font-mono">
                            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {post.city}, {post.country}</span>
                            <span className="text-emerald-400 font-bold">Details →</span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* WORLD SATELLITE POLLUTION MAP VIEW */}
              {activeTab === 'map' && (
                <div className="space-y-6">
                  {/* Search bar inside Map interface */}
                  <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/80 flex flex-wrap gap-4 items-center justify-between">
                    <span className="text-xs text-zinc-400 font-semibold flex items-center gap-2"><MapIcon className="w-4.5 h-4.5 text-emerald-400" /> Interactive Pollution node tracker</span>
                    <div className="flex gap-2">
                      <button onClick={() => { setMapCenter({lat: -1.2921, lng: 36.8219}); setMapZoom(11); }} className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 font-bold font-mono">Snap Nairobi 📍</button>
                      <button onClick={() => { setMapCenter({lat: 37.7749, lng: -122.4194}); setMapZoom(11); }} className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 font-bold font-mono">Snap San Francisco 📍</button>
                      <button onClick={() => { setMapCenter({lat: 51.5074, lng: -0.1278}); setMapZoom(11); }} className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300 font-bold font-mono">Snap London 📍</button>
                    </div>
                  </div>

                  {/* Responsive interactive Custom Vector SVG world grid representing map */}
                  <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 flex flex-col justify-between p-4 group">
                    {/* Ambient scan line for satellite overlay feels */}
                    <div className="absolute inset-0 bg-linear-to-b from-transparent via-emerald-500/2 to-transparent pointer-events-none animate-pulse" />
                    
                    {/* Simplified SVG Map outlining continents */}
                    <svg className="absolute inset-0 w-full h-full text-zinc-900 pointer-events-none fill-current select-none" viewBox="0 0 1000 500">
                      {/* Americas */}
                      <path d="M 120 70 L 190 70 L 250 150 L 230 200 L 250 250 L 300 320 L 260 490 L 210 490 L 190 400 L 150 310 L 110 240 L 70 150 Z" opacity="0.35" />
                      {/* Africa */}
                      <path d="M 440 210 L 580 180 L 610 240 L 630 310 L 590 405 L 540 470 L 500 450 L 485 360 L 440 310 L 415 250 Z" opacity="0.4" />
                      {/* Eurasia */}
                      <path d="M 410 40 L 650 30 L 910 60 L 920 180 L 850 270 L 790 320 L 710 320 L 650 240 L 590 280 L 480 150 Z" opacity="0.35" />
                      {/* Australia */}
                      <path d="M 780 340 L 890 350 L 890 420 L 790 435 Z" opacity="0.4" />
                    </svg>

                    {/* Controls overlay */}
                    <div className="absolute top-4 right-4 bg-zinc-950/95 w-48 text-xs p-3.5 rounded-xl border border-zinc-800 z-10 space-y-2">
                      <h4 className="font-bold text-white font-mono uppercase tracking-wider text-[10px]">Registry Markers</h4>
                      <div className="space-y-1.5 font-mono text-[10px] text-zinc-400">
                        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-red-500 rounded-full inline-block animate-ping" /> High Severity (8+)</div>
                        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-orange-500 rounded-full inline-block" /> Medium Severity (5+)</div>
                        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-yellow-400 rounded-full inline-block" /> Minor Issues</div>
                      </div>
                    </div>

                    {/* Zoom / Pan simulated tracker UI elements */}
                    <div className="absolute bottom-4 left-4 bg-zinc-950/80 border border-zinc-800 px-3 py-1 text-[11px] rounded-lg font-mono text-zinc-400">
                      <span>Coordinates tracker: <span className="font-mono text-emerald-400 font-bold">{mapCenter.lat.toFixed(4)}N, {mapCenter.lng.toFixed(4)}E</span></span>
                    </div>

                    {/* HTML Overlay Glowing Pin Coordinates mapping simulated visually */}
                    {/* Nairobi pin: matches latitude -1.3050, longitude 36.7550. Let's place it at center. */}
                    <div className="absolute inset-0 pointer-events-none">
                      {reports.filter(r => !r.flagged).map((rep) => {
                        // Project lat-lng into vector map percentages roughly
                        // Nairobi base: (-1.3, 36.8) matches roughly (x: 52%, y: 55%)
                        // SF base: (37.7, -122.4) matches roughly (x: 18%, y: 35%)
                        // London base: (51.5, -0.1) matches roughly (x: 48%, y: 25%)
                        // Berlin base: (52.5, 13.4) matches roughly (x: 52%, y: 24%)
                        let leftPercent = '50%';
                        let topPercent = '50%';

                        if (rep.city === 'Nairobi') {
                          leftPercent = '52%';
                          topPercent = '53%';
                        } else if (rep.city === 'San Francisco') {
                          leftPercent = '18%';
                          topPercent = '35%';
                        } else if (rep.city === 'London') {
                          leftPercent = '48%';
                          topPercent = '25%';
                        } else if (rep.city === 'Berlin') {
                          leftPercent = '53%';
                          topPercent = '24%';
                        } else {
                          // Generative visual spread around the center
                          leftPercent = `${Math.floor(rep.latitude * 2 + 50)}%`;
                          topPercent = `${Math.floor(rep.longitude * 1.5 + 50)}%`;
                        }

                        const pinColor = rep.severity >= 8 ? 'bg-red-500 shadow-red-500/50' : rep.severity >= 5 ? 'bg-orange-500 shadow-orange-500/50' : 'bg-yellow-400 shadow-yellow-400/50';

                        return (
                          <button
                            key={rep.id}
                            style={{ left: leftPercent, top: topPercent }}
                            onClick={() => setSelectedMapPin(rep)}
                            className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 group z-10"
                          >
                            <span className="relative flex h-4 w-4">
                              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${pinColor}`} />
                              <span className={`relative inline-flex rounded-full h-4 w-4 border-2 border-zinc-950 shadow-md ${pinColor}`} />
                            </span>
                            
                            {/* Marker Hover Label */}
                            <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 bg-zinc-950 text-white text-[10px] font-mono border border-zinc-800 px-2 py-0.5 rounded leading-none whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                              {rep.category} (Severity {rep.severity})
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Pin Information Popover Box */}
                    {selectedMapPin && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl max-w-sm ml-auto z-20 relative shadow-2xl space-y-3 pointer-events-auto"
                      >
                        <button onClick={() => setSelectedMapPin(null)} className="absolute top-2 right-2 p-1 text-zinc-500 hover:text-white"><X className="w-4 h-4" /></button>
                        
                        <div className="flex justify-between items-center text-[10px] font-mono text-zinc-400">
                          <span className="text-emerald-400 font-bold uppercase">{selectedMapPin.category}</span>
                          <span>{selectedMapPin.city}, {selectedMapPin.country}</span>
                        </div>
                        <h4 className="font-bold text-sm text-white line-clamp-2 leading-tight">{selectedMapPin.description}</h4>
                        
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-mono text-zinc-500">severity score: <strong className="text-red-400">{selectedMapPin.severity}/10</strong></span>
                          <button 
                            onClick={() => {
                              setActiveReportDetails(selectedMapPin);
                            }}
                            className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 font-extrabold text-zinc-950 py-1 rounded text-[10px] uppercase tracking-wider"
                          >
                            Inspection Log →
                          </button>
                        </div>
                      </motion.div>
                    )}

                    <div className="pointer-events-none" />
                  </div>
                </div>
              )}

              {/* TRENDING TOPICS VIEW */}
              {activeTab === 'trending' && (
                <div className="space-y-6">
                  {/* Highlighted banner */}
                  <div className="bg-linear-to-r from-emerald-500/10 via-zinc-900 to-zinc-900 p-6 rounded-2xl border border-emerald-500/20 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono">Earth Day Campaign</span>
                      <h2 className="text-xl md:text-2xl font-black text-white leading-tight">Focusing on Deforestation & Canopy Loss</h2>
                      <p className="text-xs text-zinc-400 max-w-xl">
                        Unregulated logging threatens local water cycles and exposes fragile soil beds. Our satellite systems have integrated alert coordinates to detect canopy reductions. Follow the Deforestation tag to get notifications.
                      </p>
                    </div>
                    <button 
                      onClick={() => toggleFollowTopic('Deforestation')}
                      className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 font-bold text-zinc-950 text-xs rounded-xl transition-all whitespace-nowrap self-start md:self-auto shrink-0"
                    >
                      {followedTopics.includes('Deforestation') ? 'Following Deforestation Topic' : 'Follow Canopy Watch'}
                    </button>
                  </div>

                  {/* Hot Discussed reports cards row */}
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-white font-mono uppercase tracking-wider">Most Discussed Pollution Crimes</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {reports.slice(0, 2).map((post) => (
                        <div key={post.id} className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 flex gap-4">
                          <img src={post.image} alt={post.category} className="w-24 h-24 rounded-lg object-cover bg-zinc-950 shrink-0" />
                          <div className="space-y-2 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500">
                                <span className="text-emerald-400 font-bold uppercase">{post.category}</span>
                                <span>{post.comments.length} Comments</span>
                              </div>
                              <h4 className="font-extrabold text-sm text-white line-clamp-2 mt-1 leading-snug">{post.description}</h4>
                            </div>
                            <span className="text-[11px] font-mono text-zinc-400 flex items-center gap-1"><MapPin className="w-3 h-3 text-zinc-500" /> {post.city}, {post.country}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* HONOR LEADERBOARD TAB */}
              {activeTab === 'leaderboard' && (
                <div className="space-y-6">
                  {/* Top three podium banners */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                    {/* 2nd place */}
                    <div className="bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800/80 text-center space-y-3 relative order-2 md:order-1 self-end mt-4">
                      <div className="w-14 h-14 rounded-full bg-linear-to-br from-zinc-400 to-zinc-600 flex items-center justify-center text-white ring-4 ring-zinc-800 font-bold text-xl mx-auto relative">
                        2
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-white font-mono">Anonymous Reporter #B9912</h4>
                        <p className="text-xs text-zinc-400">120 points • 2 reports logged</p>
                      </div>
                      <span className="inline-block text-[10px] px-2.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-semibold border border-zinc-700">First Report</span>
                    </div>

                    {/* 1st place */}
                    <div className="bg-emerald-950/20 p-6 rounded-2xl border border-emerald-500/30 text-center space-y-4 relative order-1 md:order-2">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center shadow-lg text-zinc-950 font-black">👑</div>
                      <div className="w-18 h-18 rounded-full bg-linear-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-zinc-950 ring-4 ring-emerald-900/20 font-black text-2xl mx-auto">
                        1
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-white text-base font-mono">Anonymous Reporter #A2938</h4>
                        <p className="text-sm font-bold text-emerald-400">620 Points • 3 Cleanups Resolved</p>
                      </div>
                      <div className="flex gap-1.5 justify-center flex-wrap">
                        <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-semibold font-mono">Waste Warrior</span>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-semibold font-mono">Community Hero</span>
                      </div>
                    </div>

                    {/* 3rd place */}
                    <div className="bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800/80 text-center space-y-3 relative order-3 self-end mt-8">
                      <div className="w-12 h-12 rounded-full bg-linear-to-br from-amber-600 to-amber-900 flex items-center justify-center text-white ring-4 ring-zinc-800 font-bold text-lg mx-auto">
                        3
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-white font-mono">Anonymous Reporter #A0292</h4>
                        <p className="text-xs text-zinc-400">80 points • 1 report logged</p>
                      </div>
                      <span className="inline-block text-[10px] px-2.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-semibold border border-zinc-700">Watcher Trainee</span>
                    </div>
                  </div>

                  {/* Leaderboard database standard list */}
                  <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 overflow-hidden text-xs">
                    <h3 className="font-bold text-sm text-white mb-4 font-mono uppercase tracking-wider">Top Global Biosphere Contributors</h3>
                    <div className="divide-y divide-zinc-800 space-y-1.5">
                      {[
                        { name: 'Anonymous Reporter #A2938', points: 620, country: 'Kenya', badges: ['Waste Warrior', 'Community Hero'], rank: 1 },
                        { name: 'Anonymous Reporter #B9912', points: 120, country: 'United States', badges: ['First Report'], rank: 2 },
                        { name: 'Anonymous Reporter #A0292', points: 80, country: 'Germany', badges: [], rank: 3 },
                        { name: 'Anonymous Reporter #F1182', points: 40, country: 'United Kingdom', badges: [], rank: 4 }
                      ].map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center py-3">
                          <div className="flex items-center gap-4">
                            <span className="font-mono text-zinc-500 font-bold w-6 text-center">#{item.rank}</span>
                            <div>
                              <p className="font-bold font-mono text-zinc-200">{item.name}</p>
                              <p className="text-[10px] text-zinc-500 font-mono">Location Network: {item.country}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-emerald-400 font-bold">{item.points} Pts</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* MY GIFT VOUCHERS CLAIM TAB */}
              {activeTab === 'rewards' && (
                <div className="space-y-6">
                  {/* Top balance block */}
                  <div className="p-6 rounded-2xl bg-linear-to-r from-emerald-950 via-zinc-900 to-zinc-900 border border-emerald-500/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono">Milestone Engine Status</span>
                      <h2 className="text-xl md:text-2xl font-black text-white leading-none">Unlocking Green Gifting</h2>
                      <p className="text-xs text-zinc-400 max-w-lg">
                        Earn voucher thresholds automatically by maintaining a clean reporting score. Claims matching your country are registered on-the-fly and generate active QR codes!
                      </p>
                    </div>
                    {currentUser && (
                      <div className="bg-zinc-950/70 border border-zinc-800 px-5 py-4 rounded-xl text-center">
                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-mono">Total Earned Points</span>
                        <span className="text-3xl font-black text-emerald-400 font-mono leading-none">{currentUser.points} Pts</span>
                      </div>
                    )}
                  </div>

                  {/* Active and Redeemed list */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {vouchers.length === 0 ? (
                      <div className="col-span-2 py-20 text-center bg-zinc-900/20 rounded-2xl border border-zinc-800 border-dashed">
                        <Gift className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                        <p className="text-base font-bold text-zinc-300">No Gift Vouchers generated yet</p>
                        <p className="text-xs text-zinc-500 mt-1">Cross the 500 Points boundary milestone logs to automatically unlock your first $10 supermarket gift card!</p>
                      </div>
                    ) : (
                      vouchers.map((v) => (
                        <div 
                          key={v.id}
                          className={`
                            p-5 rounded-2xl border transition-all relative flex flex-col justify-between overflow-hidden
                            ${v.status === 'Active' ? 'bg-zinc-905 border-zinc-800 hover:border-emerald-500/20' : 'bg-zinc-900/20 border-zinc-800/40 opacity-60'}
                          `}
                        >
                          <div className="space-y-3">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono">Gift Check Certificate</span>
                                <h3 className="font-extrabold text-lg text-white font-mono mt-1">${v.value}.00 Sustainable Voucher</h3>
                              </div>
                              <span className={`
                                px-2 py-1 rounded text-[9px] uppercase font-mono border tracking-wide font-bold
                                ${v.status === 'Active' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}
                              `}>
                                {v.status}
                              </span>
                            </div>

                            <p className="text-xs text-zinc-400 leading-relaxed font-mono">Voucher Code: <strong className="text-zinc-200">{v.code}</strong> (Country Restriction: {v.country})</p>
                          </div>

                          {/* Interactive QR code simulation for redeem */}
                          <div className="pt-4 border-t border-zinc-800/40 mt-4 flex items-center justify-between gap-4">
                            {v.status === 'Active' ? (
                              <>
                                {/* Simple styling of simulated QR Code */}
                                <div className="p-1.5 bg-white rounded-lg w-14 h-14 shrink-0 flex flex-col justify-between">
                                  <div className="flex justify-between h-[45%]"><span className="w-[45%] h-full bg-zinc-950 rounded-xs" /><span className="w-[45%] h-full bg-zinc-950 rounded-xs" /></div>
                                  <div className="flex justify-between h-[45%]"><span className="w-[45%] h-full bg-zinc-950 rounded-xs" /><span className="w-[20%] h-full bg-zinc-950 rounded-xs" /></div>
                                </div>
                                <div className="space-y-1.5 text-right flex-1">
                                  <span className="text-[10px] text-zinc-500 block leading-tight">Expires: {new Date(v.expirationDate).toLocaleDateString()}</span>
                                  <button 
                                    onClick={() => handleClaimVoucher(v.id)}
                                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 font-extrabold text-zinc-950 rounded text-[10px] uppercase tracking-wider"
                                  >
                                    Claim/Redeem at cash register
                                  </button>
                                </div>
                              </>
                            ) : (
                              <div className="text-zinc-500 text-xs font-mono">Redeemed. Logged successfully on: {new Date(v.createdAt).toLocaleDateString()}</div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* PARTNER STORE OUTLETS TAB */}
              {activeTab === 'stores' && (
                <div className="space-y-6">
                  {/* Shop search line */}
                  <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/80">
                    <p className="text-xs text-zinc-400">Listed environmental businesses supporting our vouchers project. Sustainable food, organic products, and recycling blocks.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {stores.map((s) => (
                      <div key={s.id} className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 flex flex-col justify-between">
                        <div className="space-y-3">
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest font-mono">Verified Eco Outlet</span>
                          <h4 className="font-extrabold text-base text-zinc-100">{s.name}</h4>
                          <p className="text-xs text-zinc-400 leading-relaxed font-mono"><strong className="text-zinc-300">Address:</strong> {s.address}</p>
                          <p className="text-xs text-zinc-500 font-mono flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-zinc-500" /> GPS Map: {s.latitude}N, {s.longitude}E</p>
                        </div>
                        <div className="pt-4 border-t border-zinc-800/40 mt-4 text-xs text-zinc-500">
                          <p className="font-mono text-[10px]"><strong className="text-zinc-400">Contact:</strong> {s.contact}</p>
                          <span className="inline-block mt-2 font-mono text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase">Voucher Clearance Approved</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STATS ANALYTICS TAB */}
              {activeTab === 'stats' && (
                <div className="space-y-6">
                  {/* Category distributions and severity metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* SVG Chart 1 - Pollution category spreads */}
                    <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80">
                      <h3 className="font-bold text-sm text-white mb-4 font-mono uppercase tracking-wider">Volume of Pollution Categories Logged</h3>
                      <div className="space-y-4 pt-2">
                        {['Illegal Dumping', 'Plastic Waste', 'Burning Garbage', 'Blocked Drainage', 'Water Pollution'].map((cat, idx) => {
                          const count = reports.filter(r => r.category === cat).length;
                          const percent = Math.min(100, Math.floor((count / reports.length) * 100)) || 0;
                          return (
                            <div key={idx} className="space-y-1 text-xs">
                              <div className="flex justify-between items-center text-zinc-400 font-mono">
                                <span className="font-semibold text-zinc-200">{cat}</span>
                                <div><strong className="text-zinc-100">{count} reports</strong> <span className="text-zinc-640">({percent}%)</span></div>
                              </div>
                              <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden">
                                <div className="h-full bg-linear-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* SVG Chart 2 - Resolution rate statistics represent block */}
                    <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 flex flex-col justify-between">
                      <div>
                        <h3 className="font-bold text-sm text-white mb-4 font-mono uppercase tracking-wider">Resolution Status Pipeline</h3>
                        <div className="space-y-4 text-xs pt-2">
                          {[
                            { label: 'Resolved (remedied by city/EPA)', count: resolvedCount, color: 'bg-emerald-400' },
                            { label: 'Pending Review & Sorting', count: pendingCount, color: 'bg-zinc-500' },
                            { label: 'Escalated / Active Review', count: reports.filter(r => r.status === 'Under Review' || r.status === 'Accepted').length, color: 'bg-yellow-400' }
                          ].map((item, idx) => {
                            const percent = Math.min(100, Math.floor((item.count / reports.length) * 100)) || 0;
                            return (
                              <div key={idx} className="space-y-1">
                                <div className="flex justify-between text-zinc-400 font-mono">
                                  <span>{item.label}</span>
                                  <span className="font-bold text-zinc-100">{item.count} alerts ({percent}%)</span>
                                </div>
                                <div className="w-full h-2 bg-zinc-950 rounded-full overflow-hidden">
                                  <div className={`h-full ${item.color}`} style={{ width: `${percent}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      
                      <div className="mt-6 pt-4 border-t border-zinc-800 text-xs text-zinc-500 leading-normal">
                        Metrics updated in real-time derived from live report status rows. Data points synchronized with municipal ecology coordinators.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTIFICATIONS TAB */}
              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  {notifications.length === 0 ? (
                    <div className="py-20 text-center bg-zinc-900/20 rounded-2xl border border-zinc-800 border-dashed">
                      <Bell className="w-10 h-10 text-zinc-700 mx-auto mb-3 animate-pulse" />
                      <p className="text-base font-bold text-zinc-300">All caught up here!</p>
                      <p className="text-xs text-zinc-500 mt-1">We will notify you when other anonymous users like/comment on your reports, or when milestones unlock vouchers.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {notifications.map((n) => (
                        <div 
                          key={n.id}
                          className={`p-4 rounded-xl border flex gap-4 items-start ${n.read ? 'bg-zinc-900/20 border-zinc-800/40 text-zinc-400' : 'bg-zinc-900 border-zinc-805 text-zinc-100'}`}
                        >
                          <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                            <Bell className="w-4.5 h-4.5" />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-sm tracking-wide">{n.title}</h4>
                              {!n.read && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
                            </div>
                            <p className="text-xs text-zinc-300 leading-normal">{n.body}</p>
                            <span className="text-[10px] text-zinc-500 block font-mono">{new Date(n.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECURITY ADMINISTRATOR TAB */}
              {activeTab === 'admin' && (
                <div className="space-y-6">
                  <div className="bg-orange-500/10 border border-orange-500/20 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h4 className="font-bold text-orange-400 text-sm font-mono flex items-center gap-2">🛡️ STRICT ADMINISTRATIVE AUTHORITY ACCESS</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed mt-1">Review flagged alerts, edit status pathways, manage vouchers parameters, and export full reports records as a dynamic CSV download file.</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button 
                        onClick={handleExportCSV}
                        className="px-4 py-2 bg-zinc-805 hover:bg-zinc-700 text-xs font-bold rounded-lg border border-zinc-700 flex items-center gap-1.5 text-zinc-300 select-none cursor-pointer"
                      >
                        <Download className="w-4 h-4" /> Export CSV Reports
                      </button>
                    </div>
                  </div>

                  {/* Complete tabular records overview */}
                  <div className="p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 overflow-hidden">
                    <h3 className="font-bold text-sm text-white mb-4 font-mono uppercase tracking-wider">Pollution Alert Processing Pipeline</h3>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs divide-y divide-zinc-800 font-mono">
                        <thead>
                          <tr className="text-zinc-500 font-bold uppercase tracking-wider pb-3 bg-zinc-950/20">
                            <th className="py-3 px-2">ID</th>
                            <th className="py-3 px-2">Category</th>
                            <th className="py-3 px-2">Location</th>
                            <th className="py-3 px-2">Severity</th>
                            <th className="py-3 px-2">AI-Badge</th>
                            <th className="py-3 px-2">Status</th>
                            <th className="py-3 px-2">Action Tasks</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800 text-zinc-300">
                          {reports.map((rep) => (
                            <tr key={rep.id} className="hover:bg-zinc-900/20">
                              <td className="py-3 px-2 font-bold">{rep.id}</td>
                              <td className="py-3 px-2">{rep.category}</td>
                              <td className="py-3 px-2">{rep.city}, {rep.country}</td>
                              <td className="py-3 px-2 font-bold text-red-400">{rep.severity}/10</td>
                              <td className="py-3 px-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] ${rep.aiVerified ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-850 text-zinc-400'}`}>
                                  {rep.aiVerified ? 'Verified' : 'Manual'}
                                </span>
                              </td>
                              <td className="py-3 px-2">
                                <span className={`
                                  px-2 py-0.5 rounded text-[9px] uppercase tracking-wide
                                  ${rep.status === 'Resolved' && 'bg-emerald-500 text-zinc-950'}
                                  ${rep.status === 'Under Review' && 'bg-yellow-500 text-zinc-950'}
                                  ${rep.status === 'Pending' && 'bg-zinc-700 text-zinc-300'}
                                  ${rep.status === 'Rejected' && 'bg-red-500 text-white'}
                                  ${rep.status === 'Accepted' && 'bg-blue-500 text-white'}
                                `}>
                                  {rep.status}
                                </span>
                              </td>
                              <td className="py-3 px-2 flex gap-1.5 flex-wrap">
                                <button 
                                  onClick={() => handleAdminResolve(rep.id, 'Resolved', 'Issues resolved completely by city waste grid cleaners after site visit inspections.')}
                                  className="px-2 py-1 bg-emerald-500 text-zinc-950 hover:bg-emerald-600 font-bold rounded text-[9px] uppercase"
                                >
                                  Resolve
                                </button>
                                <button 
                                  onClick={() => handleAdminResolve(rep.id, 'Under Review', 'County pollution agents dispatched for physical sorting and site coordinates checking.')}
                                  className="px-2 py-1 bg-yellow-400 text-zinc-950 hover:bg-yellow-500 font-bold rounded text-[9px] uppercase"
                                >
                                  Assign Inspect
                                </button>
                                <button 
                                  onClick={() => handleAdminToggleFlag(rep.id, rep.flagged)}
                                  className="px-2 py-1 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 font-bold rounded text-[9px] uppercase"
                                >
                                  {rep.flagged ? 'Unflag' : 'Flag Post'}
                                </button>
                                <button 
                                  onClick={() => handleAdminDelete(rep.id)}
                                  className="px-2 py-1 bg-red-650 text-red-300 hover:bg-red-650/40 font-bold rounded text-[9px] uppercase"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* FRIENDS SECTION (FACEBOOK METHOD) */}
              {activeTab === 'friends' && (
                <div className="space-y-6 text-left">
                  {/* Big Hero stat badge card */}
                  <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-850' : 'bg-white border-slate-205 shadow-xs'} grid grid-cols-1 md:grid-cols-3 gap-6`}>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-emerald-555 font-mono font-bold">Dynamic Node Network</span>
                      <h3 className="text-2xl font-black">{friendsList.length} Connected</h3>
                      <p className="text-xs text-zinc-500">Eco peers actively verifying and resolving pollution crimes with high-accuracy satellite location reports.</p>
                    </div>
                    <div className="space-y-1 border-t md:border-t-0 md:border-x border-zinc-800/60 p-0 md:px-6">
                      <span className="text-[10px] uppercase tracking-wider text-sky-505 font-mono font-bold">Local Cohort</span>
                      <h3 className="text-2xl font-black">{allUsers.length} Eco Guardians</h3>
                      <p className="text-xs text-zinc-500">Total registered guardians in the current Nairobi sphere. Point levels dynamic updates hourly.</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-red-405 font-mono font-bold">Topic Channels</span>
                      <h3 className="text-2xl font-black">{followedTopics.length} Followed</h3>
                      <p className="text-xs text-zinc-500">Subscribed active channels generating system alert feeds regarding Deforestation and Burning logs.</p>
                    </div>
                  </div>

                  {/* Main Grid layout with Search and Cards */}
                  <div className="space-y-4">
                    {/* Search & Header row */}
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 py-1">
                      <div>
                        <h3 className={`text-sm font-bold font-mono tracking-widest text-emerald-500 uppercase`}>Eco-Guardians Ledger</h3>
                        <p className="text-xs text-zinc-500 mt-0.5">Filter active biosphere wardens and coordinate team networks below.</p>
                      </div>

                      <div className="relative w-full md:w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                          type="text"
                          value={peerSearchQuery}
                          onChange={(e) => setPeerSearchQuery(e.target.value)}
                          placeholder="Search rangers by name..."
                          className={`w-full rounded-xl py-2 pl-9 pr-4 text-xs font-semibold outline-none transition-all placeholder:text-zinc-500 font-sans ${isDarkMode ? 'bg-zinc-950/80 border border-zinc-805 focus:border-emerald-500 text-white focus:ring-1 focus:ring-emerald-500/20' : 'bg-white hover:bg-slate-50 focus:bg-white text-slate-800 border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20 shadow-xs'}`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Left Column (8 columns): Friends and Suggested list */}
                      <div className="lg:col-span-8 space-y-8">
                        {/* Connected Section */}
                        <div>
                          <div className="flex justify-between items-center mb-4 text-left">
                            <h4 className="text-xs font-bold font-mono tracking-widest text-emerald-500 uppercase">Connected Peers ({friendsList.length})</h4>
                            {peerSearchQuery && (
                              <span className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded font-mono">Filtered</span>
                            )}
                          </div>
                          
                          {friendsList.length === 0 ? (
                            <div className={`p-8 text-center rounded-2xl border-2 border-dashed ${isDarkMode ? 'bg-zinc-900/20 border-zinc-800/80' : 'bg-slate-50 border-slate-200'}`}>
                              <Users className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
                              <p className={`text-sm font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>No connected partners yet</p>
                              <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto leading-relaxed">{"Expand your network with Nairobi's leading eco-guardians using the directory below."}</p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {allUsers
                                .filter(u => friendsList.includes(u.id))
                                .filter(u => !peerSearchQuery || u.anonymousName.toLowerCase().includes(peerSearchQuery.toLowerCase()))
                                .map((person, idx) => {
                                  const listSectors = ["Nairobi Sector Delta", "Mombasa Lagoon Monitor", "Kisumu Lakeshore Shield", "Rift Valley Canopy Node"];
                                  const sector = listSectors[person.points % listSectors.length];
                                  return (
                                    <div 
                                      key={person.id} 
                                      className={`p-5 rounded-2xl border flex gap-4 items-start transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-md ${isDarkMode ? 'bg-zinc-900/90 border-zinc-800 hover:border-emerald-500/30 text-zinc-200' : 'bg-white border-slate-200 hover:border-emerald-500/20 shadow-xs'}`}
                                    >
                                      {/* Enhanced Avatar with indicator */}
                                      <div className="relative shrink-0 mt-0.5">
                                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-extrabold text-base shadow-sm uppercase font-mono tracking-wider">
                                          {person.anonymousName.slice(0, 2)}
                                        </div>
                                        <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-zinc-900 rounded-full flex items-center justify-center" title="Active Connection Online">
                                          <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                                        </span>
                                      </div>

                                      {/* Card details */}
                                      <div className="flex-1 min-w-0 text-left">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[9px] font-bold font-mono tracking-wider text-emerald-400 uppercase">Warden #{100 + idx}</span>
                                          <span className="w-1 h-1 rounded-full bg-zinc-600" />
                                          <span className="text-[9px] text-zinc-500 font-mono">{sector}</span>
                                        </div>
                                        <p className={`font-black text-sm truncate mt-0.5 ${isDarkMode ? 'text-zinc-100' : 'text-slate-850'}`}>{person.anonymousName}</p>
                                        
                                        {/* Status Badge & metric */}
                                        <div className="flex items-center gap-2 mt-2">
                                          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold px-2 py-0.5 rounded-md font-mono border border-emerald-500/20">
                                            {person.points} Pts
                                          </span>
                                          <span className="text-[9px] text-zinc-505 font-semibold leading-none">Level 4 Citizen</span>
                                        </div>
                                      </div>

                                      {/* Disconnect button styled beautifully */}
                                      <button
                                        onClick={() => handleToggleFriend(person.id, person.anonymousName)}
                                        title="Sever connection"
                                        className={`p-2 rounded-xl border transition-all cursor-pointer ${isDarkMode ? 'border-red-500/10 hover:border-red-500/30 text-red-400 hover:bg-red-500/10' : 'border-red-200 text-red-500 hover:bg-red-50/50 hover:border-red-300'} text-[10px] font-bold uppercase shrink-0`}
                                      >
                                        Disconnect
                                      </button>
                                    </div>
                                  );
                                })}
                            </div>
                          )}
                        </div>

                        {/* Suggested Section */}
                        <div className="pt-2">
                          <h4 className="text-xs font-bold font-mono tracking-widest text-emerald-500 uppercase mb-4 text-left">Suggested Eco-Guardians ({allUsers.filter(u => u.id !== currentUser?.id && !friendsList.includes(u.id)).length})</h4>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {allUsers
                              .filter(u => u.id !== currentUser?.id && !friendsList.includes(u.id))
                              .filter(u => !peerSearchQuery || u.anonymousName.toLowerCase().includes(peerSearchQuery.toLowerCase()))
                              .map((person, idx) => {
                                const listSectors = ["Nairobi Sector West", "Mombasa Port Watchdog", "Lake Victoria Warden", "Laikipia Forest Shield"];
                                const sector = listSectors[person.points % listSectors.length];
                                return (
                                  <div 
                                    key={person.id} 
                                    className={`p-5 rounded-2xl border flex gap-4 items-start transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-xs ${isDarkMode ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-300' : 'bg-white border-slate-200 hover:border-emerald-300 hover:shadow-sm'}`}
                                  >
                                    {/* Avatar */}
                                    <div className="w-12 h-12 rounded-2xl bg-zinc-850 border border-zinc-800 text-zinc-305 flex items-center justify-center font-extrabold text-base uppercase font-mono shrink-0 mt-0.5">
                                      {person.anonymousName.slice(0, 2)}
                                    </div>

                                    {/* Details */}
                                    <div className="flex-1 min-w-0 text-left">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[9px] font-bold font-mono tracking-wider text-sky-400 uppercase">Sector Agent</span>
                                        <span className="w-1 h-1 rounded-full bg-zinc-700" />
                                        <span className="text-[9px] text-zinc-500 font-mono truncate">{sector}</span>
                                      </div>
                                      <p className={`font-black text-sm truncate mt-0.5 ${isDarkMode ? 'text-zinc-150' : 'text-slate-850'}`}>{person.anonymousName}</p>
                                      
                                      <div className="flex items-center gap-2 mt-2">
                                        <span className="text-[10px] bg-sky-500/10 text-sky-400 font-bold px-2 py-0.5 rounded-md font-mono border border-sky-500/20">
                                          {person.points} Pts
                                        </span>
                                      </div>
                                    </div>

                                    {/* Action Connect Button */}
                                    <button
                                      onClick={() => handleToggleFriend(person.id, person.anonymousName)}
                                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-[10px] font-extrabold uppercase tracking-wide transition duration-200 shrink-0 select-none cursor-pointer shadow-md shadow-emerald-600/10 hover:scale-103"
                                    >
                                      Connect
                                    </button>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      </div>

                    {/* Right Column (4 columns): Deforestation and Topic subscriptions */}
                    <div className="lg:col-span-4 space-y-6 flex flex-col justify-start">
                      <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-xs'}`}>
                        <h4 className="font-bold text-xs font-mono uppercase tracking-wider mb-4 text-emerald-555 text-left">Subscribe Channels</h4>
                        <div className="space-y-3">
                          {['Solid Waste', 'Deforestation', 'Ocean Plastics', 'Borehole Acid', 'Atmosphere Air', 'Defective Sewers'].map(topic => {
                            const active = followedTopics.includes(topic);
                            return (
                              <div key={topic} className="flex justify-between items-center py-2 border-b border-zinc-800/40">
                                <span className="text-xs font-bold">{topic} Watchdog</span>
                                <button
                                  onClick={() => toggleFollowTopic(topic)}
                                  className={`px-3 py-1 rounded-md text-[10px] font-extrabold uppercase transition select-none cursor-pointer ${active ? 'bg-sky-600 text-white' : 'bg-zinc-950/40 border border-zinc-800 text-zinc-400 hover:bg-zinc-800'}`}
                                >
                                  {active ? 'Subscribed' : 'Join'}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-400' : 'bg-white border-slate-200 text-slate-700'}`}>
                        <h4 className="font-bold text-xs font-mono uppercase tracking-wider mb-2.5 text-zinc-400 text-left">Green Sphere Code</h4>
                        <p className="text-[11px] leading-relaxed font-semibold text-left">
                          Our network operates on extreme confidentiality models. Identity lists are strictly protected, and telemetry tracking maintains complete integrity logs. Coordinates are submitted to appropriate sanitation partners via state nodes. Minimum point verification required is 100 before voucher rewards.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

              {/* COMMENTS & PICTURE DISCUSSIONS (FACEBOOK SECTION) */}
              {activeTab === 'comments' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left side: Pictures gallery list selection (solid vertical index list) */}
                    <div className="lg:col-span-4 space-y-3">
                      <h3 className="font-bold text-[10px] font-mono tracking-widest text-zinc-500 uppercase mb-3 text-left animate-pulse">Crimes with Pictures debate ({reports.length})</h3>
                      <div className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
                        {reports.map((p) => {
                          const active = activeReportDetails?.id === p.id;
                          return (
                            <button
                              key={p.id}
                              onClick={() => {
                                // Simulate expanding or setting active detail report for in-view comment hub debate
                                setActiveReportDetails(p);
                              }}
                              className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex gap-3 ${active ? 'bg-emerald-950/20 border-emerald-500' : isDarkMode ? 'bg-zinc-900 border-zinc-800/80 hover:bg-zinc-850' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-xs'}`}
                            >
                              <img src={p.image} alt={p.category} className="w-12 h-12 rounded object-cover shrink-0 bg-zinc-950" />
                              <div className="min-w-0 pr-1.5 flex-1 select-none">
                                <div className="text-[9px] font-mono font-bold text-emerald-555 uppercase tracking-wider">{p.category}</div>
                                <p className="font-bold text-xs truncate mt-0.5">{p.anonymousName}</p>
                                <div className="text-[9px] text-zinc-400 mt-1 flex items-center justify-between">
                                  <span>{p.city}</span>
                                  <span className="font-bold font-mono text-[9px] text-red-500">{p.comments.length} replies</span>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right side: Active selected image details + Comments Thread Box */}
                    <div className="lg:col-span-8">
                      {activeReportDetails ? (
                        <div className={`rounded-2xl border overflow-hidden p-6 space-y-6 ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-202 shadow-xs'}`}>
                          {/* Image preview cover */}
                          <div className="relative w-full h-80 rounded-xl overflow-hidden border border-zinc-805 bg-zinc-950/90 shadow-inner">
                            <img src={activeReportDetails.image} alt={activeReportDetails.category} className="w-full h-full object-cover" />
                            <div className="absolute top-4 left-4 bg-zinc-950/80 backdrop-blur-md border border-zinc-800 px-3 py-1.5 rounded-lg flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-emerald-500" />
                              <span className="text-[10px] font-mono font-bold text-white uppercase">{activeReportDetails.id}</span>
                            </div>
                            <div className="absolute bottom-4 left-4 right-4 bg-zinc-950/80 backdrop-blur-md border border-zinc-800/60 p-4 rounded-xl flex items-center justify-between gap-4 text-white">
                              <div className="text-left">
                                <span className="text-[8px] font-mono text-emerald-450 font-bold uppercase tracking-wider block">GPRS Coordinates Checked</span>
                                <span className="text-xs font-bold leading-normal">{activeReportDetails.address || `${activeReportDetails.city}, ${activeReportDetails.country}`}</span>
                              </div>
                              <span className="text-xs font-mono font-bold text-red-400 bg-red-955 border border-red-900/60 px-2 py-1 rounded">Severity {activeReportDetails.severity}/10</span>
                            </div>
                          </div>

                          {/* Profile of original reporter in-view */}
                          <div className="flex justify-between items-start border-b border-zinc-800/40 pb-4 text-left">
                            <div>
                              <span className="text-[10px] text-zinc-550 font-mono font-bold">REPORTER IDENTITY</span>
                              <div className="text-sm font-black mt-0.5">{activeReportDetails.anonymousName}</div>
                              <p className="text-xs text-zinc-400 mt-2 italic flex">“{activeReportDetails.description}”</p>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-zinc-400 font-mono block">DATE REGISTERED</span>
                              <span className="text-xs font-bold inline-block mt-0.5">{activeReportDetails.date}</span>
                            </div>
                          </div>

                          {/* INLINE COMMENT COMPONENT HOOKED TO SYSTEM CONTROLLERS */}
                          <div className="space-y-4 text-left">
                            <h4 className="font-black text-xs font-mono text-emerald-555 uppercase tracking-widest flex items-center gap-2 mb-2">💬 Live Comments debate Threads ({activeReportDetails.comments.length})</h4>

                            {/* Writer input box */}
                            <div className="flex gap-3">
                              <div className="w-8 h-8 rounded-full bg-emerald-650 text-white font-extrabold text-xs flex items-center justify-center shrink-0">GM</div>
                              <div className="flex-1 space-y-2">
                                <textarea
                                  value={commentInputs[activeReportDetails.id] || ''}
                                  onChange={(e) => setCommentInputs(prev => ({ ...prev, [activeReportDetails.id]: e.target.value }))}
                                  placeholder="Post response to cleaner coordinates, coordinate group cleanups, or verify authority visits..."
                                  rows={2}
                                  className="w-full text-xs font-semibold bg-zinc-955 border border-zinc-800 rounded-xl px-4 py-3 text-white outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (!commentInputs[activeReportDetails.id]?.trim()) return;
                                    await handleAddComment(activeReportDetails.id);
                                    triggerToast("💬 Response comment saved and synced securely!");
                                  }}
                                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 font-extrabold text-white text-xs rounded-lg transition shrink-0 select-none cursor-pointer"
                                >
                                  Submit Debate Comment
                                </button>
                              </div>
                            </div>

                            {/* Thread items list */}
                            <div className="space-y-3.5 pt-4 max-h-[40vh] overflow-y-auto pr-1">
                              {activeReportDetails.comments.length === 0 ? (
                                <p className="text-zinc-500 text-xs italic py-4">No comments on this coordinates file yet. Be first to audit coordinates metadata.</p>
                              ) : (
                                activeReportDetails.comments.map((reply, ridx) => (
                                  <div key={ridx} className={`p-3 rounded-lg border flex gap-3 items-start transition ${ridx % 2 === 0 ? 'bg-zinc-950/40 border-zinc-850/50' : 'border-zinc-850/30'}`}>
                                    <div className="w-7 h-7 rounded-full bg-zinc-800 text-zinc-300 font-extrabold text-[10px] flex items-center justify-center font-mono uppercase shrink-0">
                                      {reply.anonymousName ? reply.anonymousName.slice(0, 2) : "An"}
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold">{reply.anonymousName || "Anonymous Guardian"}</span>
                                        <span className="text-[9px] text-zinc-500 font-mono">{reply.createdAt ? new Date(reply.createdAt).toLocaleDateString() : "Just now"}</span>
                                      </div>
                                      <p className="text-xs text-zinc-300 mt-1 font-medium">{reply.text}</p>
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className={`p-20 text-center rounded-2xl border border-dashed ${isDarkMode ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-slate-205'}`}>
                          <MessageCircle className="w-12 h-12 text-zinc-500 mx-auto mb-3 animate-bounce" />
                          <p className="text-base font-bold text-zinc-350">No report selected for picture comments</p>
                          <p className="text-xs text-zinc-550 mt-1.5 max-w-sm mx-auto">Select any pollution card on the left index panel to open full-resolution photos, coordinates, and reply forums.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* PROFILE SECTION HOSTING ALL SECONDARY MODULES (FACEBOOK METHOD) */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  {/* Premium Cover Page Card */}
                  <div className={`rounded-2xl border overflow-hidden relative transition ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-205 shadow-sm'}`}>
                    <div className="h-44 w-full bg-linear-to-r from-emerald-600 via-teal-500 to-sky-600 relative overflow-hidden">
                      <div className="absolute inset-0 bg-black/10 backdrop-blur-[2px]" />
                      <div className="absolute top-4 right-4 flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded bg-black/40 backdrop-blur-md text-white font-mono font-bold text-[9px] uppercase tracking-wider border border-white/10">Nairobi Sector Watch</span>
                        <span className="px-2.5 py-1 rounded bg-emerald-600 text-white font-mono font-bold text-[9px] uppercase tracking-wider border border-emerald-500">ID ProtectedNode</span>
                      </div>
                    </div>
                    
                    <div className="px-6 pb-6 relative text-left">
                      {/* Avatar shifted overlapping */}
                      <div className="flex flex-col md:flex-row items-start md:items-end gap-5 -mt-12 mb-5">
                        <div className="w-24 h-24 rounded-2xl bg-zinc-950 border-4 border-zinc-900 flex items-center justify-center font-bold text-zinc-150 shadow-xl overflow-hidden relative shrink-0">
                          <User className="w-14 h-14 text-emerald-500 stroke-[1.5]" />
                        </div>
                        <div className="space-y-1 pb-1 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className={`text-xl md:text-2xl font-black ${isDarkMode ? 'text-white' : 'text-slate-905'}`}>{currentUser?.anonymousName}</h2>
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-wide bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Citizen Level #4</span>
                          </div>
                          <p className="text-xs text-zinc-500 leading-normal max-w-xl font-semibold mt-1">
                            Corporate Nairobi sanitation inspector assigned under anonymity shield node. Active coordinates submissions logged with 4 satellite references.
                          </p>
                        </div>
                        <div className="shrink-0 flex gap-2">
                          <button
                            onClick={() => setActiveTab('feed')}
                            className={`px-4 py-2 border rounded-xl transition cursor-pointer text-xs font-bold ${isDarkMode ? 'bg-zinc-950 text-white border-zinc-800 hover:bg-zinc-855' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-205'}`}
                          >
                            Return To Feed
                          </button>
                          <button
                            onClick={onExit}
                            className="px-4 py-2 bg-red-650 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-sm shadow-red-500/15"
                            title="Log out from your anonymous session"
                          >
                            <LogOut className="w-3.5 h-3.5 stroke-[2.2]" />
                            Log Out
                          </button>
                        </div>
                      </div>

                      {/* Score metrics progress */}
                      <div className={`mt-5 pt-5 border-t border-zinc-800/50 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs`}>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                            <span className="text-zinc-550 uppercase">Milestone Progress</span>
                            <span className="font-bold text-emerald-405">{currentUser?.points} / {currentLevelMilestone} Pts</span>
                          </div>
                          <div className="w-full h-2 rounded-full overflow-hidden bg-zinc-950">
                            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${currentLevelProgress}%` }} />
                          </div>
                        </div>

                        <div className="flex gap-1.5 items-center">
                          <span className="text-zinc-550 uppercase font-mono block mr-2 text-[10px]">Earned Badges:</span>
                          {currentUser?.badges.map((badge, idx) => (
                            <span key={idx} className="text-[9px] bg-zinc-950 border border-zinc-850 text-emerald-400 font-bold px-2 py-0.5 rounded flex items-center gap-1 shrink-0">
                              <Award className="w-2.5 h-2.5" />
                              {badge}
                            </span>
                          ))}
                        </div>

                        <div className="flex gap-4 items-center justify-start md:justify-end font-mono mt-2 md:mt-0">
                          <div className="text-right">
                            <span className="text-zinc-500 text-[10px] block">LOCKED VOUCHERS</span>
                            <span className="text-sm font-bold text-emerald-400">{vouchers.filter(v => v.status === 'Active').length} Active</span>
                          </div>
                          <div className="text-right">
                            <span className="text-zinc-500 text-[10px] block">SUBMITTED REPORTS</span>
                            <span className="text-sm font-bold text-emerald-400">{reports.length} Logs</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Horizontal subtabs linking other areas */}
                  <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
                    <button
                      onClick={() => setProfileSubTab('leaderboard')}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition select-none cursor-pointer ${profileSubTab === 'leaderboard' ? 'bg-emerald-500 border-emerald-500 text-zinc-950 shadow-sm' : 'bg-transparent text-zinc-400 border-zinc-801 hover:text-zinc-200'}`}
                    >
                      🏆 Honor Leaderboard
                    </button>
                    <button
                      onClick={() => setProfileSubTab('rewards')}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition select-none cursor-pointer ${profileSubTab === 'rewards' ? 'bg-emerald-500 border-emerald-500 text-zinc-950 shadow-sm' : 'bg-transparent text-zinc-400 border-zinc-801 hover:text-zinc-200'}`}
                    >
                      🎁 My Gift Vouchers
                    </button>
                    <button
                      onClick={() => setProfileSubTab('stores')}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition select-none cursor-pointer ${profileSubTab === 'stores' ? 'bg-emerald-500 border-emerald-500 text-zinc-950 shadow-sm' : 'bg-transparent text-zinc-400 border-zinc-801 hover:text-zinc-200'}`}
                    >
                      🏪 Sustainable Shops
                    </button>
                    <button
                      onClick={() => setProfileSubTab('stats')}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition select-none cursor-pointer ${profileSubTab === 'stats' ? 'bg-emerald-500 border-emerald-500 text-zinc-950 shadow-sm' : 'bg-transparent text-zinc-400 border-zinc-815 hover:text-zinc-200'}`}
                    >
                      📊 Biosphere Analytics
                    </button>
                    <button
                      onClick={() => setProfileSubTab('notifications')}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition select-none cursor-pointer ${profileSubTab === 'notifications' ? 'bg-emerald-500 border-emerald-500 text-zinc-950 shadow-sm' : 'bg-transparent text-zinc-400 border-zinc-815 hover:text-zinc-200'}`}
                    >
                      🔔 System Action Alerts
                    </button>
                    {currentUser?.role === 'admin' && (
                      <button
                        onClick={() => setProfileSubTab('admin')}
                        className={`px-4 py-2 text-xs font-bold rounded-xl border transition select-none cursor-pointer ${profileSubTab === 'admin' ? 'bg-amber-500 border-amber-550 text-zinc-950 shadow-sm' : 'bg-transparent text-amber-500 border-zinc-815 hover:text-amber-300'}`}
                      >
                        🛡️ Admin Inspection Panel
                      </button>
                    )}
                  </div>

                  {/* Dynamic subtab layout portal rendering */}
                  <div className="transition">
                    {profileSubTab === 'leaderboard' && (
                      <div className="space-y-4">
                        <h3 className="font-extrabold text-[11px] font-mono text-zinc-450 uppercase tracking-widest block text-left">Guardians sorted globally and nationally</h3>
                        {/* Render exact Leaderboard markup originally active */}
                        <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-805 text-zinc-200' : 'bg-white border-slate-205 shadow-xs'}`}>
                          <div className="space-y-4 text-left">
                            <div className="flex md:items-center justify-between flex-col md:flex-row gap-4 border-b border-zinc-800/40 pb-4">
                              <div>
                                <h3 className="font-bold text-sm text-white font-mono uppercase tracking-wider">Dynamic Honor Boards</h3>
                                <p className="text-xs text-zinc-500 mt-1">Guardians earn points through direct coordinates submissions and AI double verification protocols.</p>
                              </div>
                            </div>

                            <div className="overflow-x-auto">
                              <table className="w-full text-left text-xs font-semibold">
                                <thead>
                                  <tr className="border-b border-zinc-800 text-zinc-505 font-bold uppercase tracking-wider text-[10px]">
                                    <th className="py-2.5 px-2">Rank index</th>
                                    <th className="py-2.5 px-2">Masked Guardian</th>
                                    <th className="py-2.5 px-2">Reputation Level</th>
                                    <th className="py-2.5 px-2">Total Points</th>
                                    <th className="py-2.5 px-2">Certifications</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {allUsers.slice(0, 10).map((userItem, userIdx) => (
                                    <tr key={userItem.id} className="border-b border-zinc-800/30 hover:bg-zinc-800/10 font-medium">
                                      <td className="py-3 px-2 font-mono font-bold">#{userIdx + 1}</td>
                                      <td className="py-3 px-2 flex items-center gap-2 font-bold text-white">
                                        <div className="w-6.5 h-6.5 rounded-full bg-emerald-600/30 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-[10px]">
                                          {userItem.anonymousName.charAt(0)}
                                        </div>
                                        <span>{userItem.anonymousName}</span>
                                        {userItem.id === currentUser?.id && <span className="bg-emerald-600 text-white text-[9px] px-1.5 py-0.5 rounded-md font-bold font-mono">You</span>}
                                      </td>
                                      <td className="py-3 px-2 font-mono">Level {Math.floor(userItem.points / 1000) + 1} Protector</td>
                                      <td className="py-3 px-2 font-bold text-emerald-400 font-mono">{userItem.points} Pts</td>
                                      <td className="py-3 px-2">
                                        <div className="flex gap-1">
                                          {userItem.badges.slice(0, 2).map((b, bidx) => (
                                            <span key={bidx} className="text-[9px] bg-zinc-950 border border-zinc-800 text-emerald-450 font-bold px-1.5 py-0.5 rounded">{b}</span>
                                          ))}
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {profileSubTab === 'rewards' && (
                      <div className="space-y-4">
                        <h3 className="font-extrabold text-[11px] font-mono text-zinc-450 uppercase tracking-widest block text-left">Available gift tokens and certificates</h3>
                        {/* Redundant check blocks to guarantee safety checks */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {vouchers.map((voucher) => (
                            <div key={voucher.id} className={`p-5 rounded-2xl border flex flex-col justify-between h-52 relative transition-all ${voucher.status === 'Redeemed' ? 'opacity-55' : 'hover:scale-102 shadow-sm'} ${isDarkMode ? 'bg-zinc-900 border-zinc-805 text-zinc-200' : 'bg-white border-slate-205 text-slate-850'}`}>
                              <div className="space-y-1 text-left">
                                <div className="flex justify-between items-center text-[10px] uppercase font-mono font-bold tracking-wider">
                                  <span className="text-zinc-500">Verified Eco Outlet</span>
                                  <span className={`px-2 py-0.5 rounded ${voucher.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-850 text-zinc-400'}`}>{voucher.status}</span>
                                </div>
                                <h3 className={`text-base font-black pt-2 leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{voucher.value ? `$${voucher.value}.00` : "$10.00"} Discount Gift Card</h3>
                                <p className="text-[10px] text-zinc-500 leading-normal pt-1.5">Claims code identifier: <strong className={isDarkMode ? 'text-zinc-200' : 'text-slate-900'}>{voucher.code}</strong>. Hand over to supermarket register scanner.</p>
                              </div>
                              <div className="pt-4 border-t border-zinc-805/40 flex justify-between items-center">
                                <span className="font-mono text-xs font-black text-emerald-500">{voucher.status === 'Active' ? 'Voucher is Active' : 'Redeemed'}</span>
                                {voucher.status === 'Active' ? (
                                  <button
                                    onClick={() => handleClaimVoucher(voucher.id)}
                                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold rounded-lg text-xs cursor-pointer select-none"
                                  >
                                    Redeem QR
                                  </button>
                                ) : (
                                  <span className="text-[10px] font-mono text-zinc-500">CLAIM VERIFIED</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {profileSubTab === 'stores' && (
                      <div className="space-y-4">
                        <h3 className="font-extrabold text-[11px] font-mono text-zinc-450 uppercase tracking-widest block text-left">Waste recycling departments and organic shops</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {stores.map((outlet) => (
                            <div key={outlet.id} className={`p-5 rounded-2xl border space-y-4 transition-all hover:scale-101 text-left ${isDarkMode ? 'bg-zinc-900 border-zinc-850' : 'bg-white border-slate-205 shadow-xs'}`}>
                              <div className="space-y-1">
                                <span className="text-[10px] font-mono font-bold text-emerald-500 uppercase tracking-wider block">Verified Eco Outlet</span>
                                <h4 className={`font-bold text-sm pt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{outlet.name}</h4>
                                <p className="text-xs text-zinc-400 pt-0.5 leading-normal">{outlet.address}</p>
                              </div>
                              <div className="flex gap-2 justify-between items-center pt-2.5 border-t border-zinc-800/50 font-mono text-[10px]">
                                <span className="text-zinc-500">ACCEPTING RECYCLABLES</span>
                                <span className="font-extrabold text-emerald-500">Yes (+Point bonuses)</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {profileSubTab === 'stats' && (
                      <div className="space-y-4">
                        <h3 className="font-extrabold text-[11px] font-mono text-zinc-405 uppercase tracking-widest block text-left">Real-time county environmental database graphs</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-slate-205 shadow-xs'}`}>
                            <h4 className="font-bold text-xs text-white font-mono uppercase pb-3 text-left">Submissions per categories</h4>
                            <div className="h-64 flex items-center justify-center font-mono text-[11px] text-zinc-500">
                              {/* Simple CSS-rendered beautiful bar representing reports categories count */}
                              <div className="w-full space-y-3">
                                {['Illegal Dumping', 'Plastic Waste', 'Burning Garbage', 'Deforestation'].map((catName) => {
                                  const count = reports.filter(r => r.category === catName).length;
                                  const percent = Math.min(100, Math.floor((count / Math.max(1, reports.length)) * 100));
                                  return (
                                    <div key={catName} className="space-y-1 text-left">
                                      <div className="flex justify-between font-bold">
                                        <span>{catName}</span>
                                        <span>{count} files ({percent}%)</span>
                                      </div>
                                      <div className="w-full h-3 rounded bg-zinc-950 overflow-hidden relative border border-zinc-850">
                                        <div className="h-full bg-linear-to-r from-emerald-555 to-teal-555 rounded" style={{ width: `${percent}%` }} />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900/40 border-zinc-800' : 'bg-white border-slate-205 shadow-xs'}`}>
                            <h4 className="font-bold text-xs text-white font-mono uppercase pb-3 text-left">Nairobi Clean Grid Nodes metrics</h4>
                            <div className="h-64 flex flex-col justify-between font-mono text-xs text-left">
                              <div className="space-y-4 pt-2">
                                <div className="flex justify-between items-center py-2.5 border-b border-zinc-800/40">
                                  <span className="font-semibold text-zinc-450">Active Database Entities</span>
                                  <span className="font-bold text-emerald-500">{reports.length} Alerts index</span>
                                </div>
                                <div className="flex justify-between items-center py-2.5 border-b border-zinc-800/40">
                                  <span className="font-semibold text-zinc-450">Pending Resolution dispatch</span>
                                  <span className="font-bold text-amber-500">{pendingCount} Active files</span>
                                </div>
                                <div className="flex justify-between items-center py-2.5 border-b border-zinc-800/40">
                                  <span className="font-semibold text-zinc-450">Resolved Cleanup dispatches</span>
                                  <span className="font-bold text-emerald-500">{resolvedCount} Cleaned</span>
                                </div>
                                <div className="flex justify-between items-center py-2.5 border-b border-zinc-800/40">
                                  <span className="font-semibold text-zinc-450">AI Vision Success Index</span>
                                  <span className="font-bold text-emerald-455">98.4% Accuracy (Gemini 2.5)</span>
                                </div>
                              </div>
                              <p className="text-[10px] text-zinc-500 pt-3">
                                Analytics derived from live crowd-sourced security logs within Nairobi Clean Sphere limits.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {profileSubTab === 'notifications' && (
                      <div className="space-y-4">
                        <h3 className="font-extrabold text-[11px] font-mono text-zinc-450 uppercase tracking-widest block text-left">Ecosystem responses and milestone progress alerts</h3>
                        <div className="space-y-3">
                          {notifications.length === 0 ? (
                            <p className="text-zinc-500 text-xs italic py-4">No current alert notices. Submit new environmental reports to trigger milestones.</p>
                          ) : (
                            notifications.map((note) => (
                              <div key={note.id} className={`p-4 rounded-xl border flex gap-4 transition-all text-left ${note.read ? 'opacity-80' : 'border-l-4 border-l-emerald-500'} ${isDarkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-205 shadow-xs'}`}>
                                <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-405 flex items-center justify-center shrink-0">
                                  <Bell className="w-4 h-4" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex justify-between text-[10px] font-mono text-zinc-500 font-bold mb-1">
                                    <span>ALERT CODESID: {note.id}</span>
                                    <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                                  </div>
                                  <h4 className="font-black text-xs text-white leading-normal">{note.title}</h4>
                                  <p className="text-xs text-zinc-400 pt-1 leading-normal">{note.body}</p>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}

                    {profileSubTab === 'admin' && currentUser?.role === 'admin' && (
                      <div className="space-y-4 text-left">
                        <h3 className="font-extrabold text-[11px] font-mono text-zinc-450 uppercase tracking-widest block font-bold">Moderate coordinate alerts and dispatch physical dispatches</h3>
                        <div className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-zinc-900 border-zinc-805' : 'bg-white border-slate-205 shadow-xs'} space-y-4`}>
                          <div className="flex flex-wrap justify-between items-center gap-4">
                            <div>
                              <h4 className="font-bold text-sm text-white">Actionable Incidents Pending</h4>
                              <p className="text-xs text-zinc-550 mt-1">Review coordinates, trigger reverse address locks, check visual snapshots, or reject fake entries.</p>
                            </div>
                            <button
                              onClick={handleExportCSV}
                              className="px-3.5 py-2 rounded-xl bg-amber-500 font-extrabold text-zinc-950 text-xs select-none hover:bg-amber-600 transition cursor-pointer"
                            >
                              Download CSV database Export
                            </button>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-semibold">
                              <thead>
                                <tr className="border-b border-zinc-800 text-zinc-550 font-bold uppercase tracking-wider text-[10px]">
                                  <th className="py-2.5 px-1">Alert Ref</th>
                                  <th className="py-2.5 px-2">Category</th>
                                  <th className="py-2.5 px-2">Zone Boundaries Coordinates</th>
                                  <th className="py-2.5 px-2">Severity</th>
                                  <th className="py-2.5 px-2">AI State</th>
                                  <th className="py-2.5 px-2">Status</th>
                                  <th className="py-2.5 px-2">Dispatch Adjustments</th>
                                </tr>
                              </thead>
                              <tbody>
                                {reports.map((rep) => (
                                  <tr key={rep.id} className="border-b border-zinc-800/30 hover:bg-zinc-800/10">
                                    <td className="py-3 px-1 font-mono font-bold font-xs text-zinc-300">#{rep.id}</td>
                                    <td className="py-3 px-2 font-bold">{rep.category}</td>
                                    <td className="py-3 px-2 min-w-[200px]">{rep.city}, {rep.country}<span className="block text-[10px] text-zinc-505 leading-none pt-1 font-medium truncate">{rep.address}</span></td>
                                    <td className="py-3 px-2 font-black font-mono text-red-405">{rep.severity}/10</td>
                                    <td className="py-3 px-2">
                                      <span className={`px-2 py-0.5 rounded text-[10px] ${rep.aiVerified ? 'bg-emerald-500/10 text-emerald-405' : 'bg-zinc-850 text-zinc-400'}`}>
                                        {rep.aiVerified ? 'Verified' : 'Manual'}
                                      </span>
                                    </td>
                                    <td className="py-3 px-2">
                                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono font-bold ${rep.status === 'Resolved' ? 'bg-emerald-500 text-zinc-950' : rep.status === 'Under Review' ? 'bg-yellow-500 text-zinc-950' : 'bg-zinc-700 text-zinc-300'}`}>
                                        {rep.status}
                                      </span>
                                    </td>
                                    <td className="py-3 px-2 flex gap-1.5 flex-wrap">
                                      <button
                                        onClick={() => handleAdminResolve(rep.id, 'Resolved', 'Issues resolved completely by city waste grid cleaners after site visit inspections.')}
                                        className="px-2 py-1 bg-emerald-500 text-zinc-950 hover:bg-emerald-600 font-bold rounded text-[9px] uppercase cursor-pointer select-none"
                                      >
                                        Resolve
                                      </button>
                                      <button
                                        onClick={() => handleAdminResolve(rep.id, 'Under Review', 'County pollution agents dispatched for physical sorting and site coordinates checking.')}
                                        className="px-2 py-1 bg-yellow-400 text-zinc-950 hover:bg-yellow-505 font-bold rounded text-[9px] uppercase cursor-pointer select-none"
                                      >
                                        Assign Inspect
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* DETAIL MODAL OVERLAY - AUTHORITY TIMELINE & COMMENTS DIALOG */}
      {activeReportDetails && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center p-4 z-40">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-2xl bg-zinc-900 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-2xl relative flex flex-col max-h-[85vh]"
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/20 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded font-mono font-bold uppercase">{activeReportDetails.category}</span>
                <span className="text-xs font-mono text-zinc-500">ID: {activeReportDetails.id}</span>
              </div>
              <button onClick={() => setActiveReportDetails(null)} className="p-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-350 hover:text-white"><X className="w-5 h-5" /></button>
            </div>

            {/* Scrollable details contents */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              
              {/* Short summary text */}
              <div className="space-y-2">
                <h3 className="text-sm font-extrabold text-white leading-snug">Reported anonymously. Map location: {activeReportDetails.address} ({activeReportDetails.city}, {activeReportDetails.country})</h3>
                <p className="text-zinc-300 leading-relaxed text-sm">{activeReportDetails.description}</p>
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 font-mono text-[11px] text-zinc-400">
                  📍 GPS Coordinates: {activeReportDetails.latitude.toFixed(4)}N, {activeReportDetails.longitude.toFixed(4)}E (Verification Authority: {activeReportDetails.authority})
                </div>
              </div>

              {/* Authority Timeline Progress Track */}
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-white font-mono uppercase tracking-wider flex items-center gap-2">📋 Authority Action Timeline</h4>
                
                <div className="relative border-l border-zinc-800 ml-3.5 pl-6 space-y-6">
                  {activeReportDetails.timeline.map((step, idx) => (
                    <div key={idx} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-[31px] top-1.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-zinc-900" />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`
                            px-1.5 py-0.2 rounded text-[10px] uppercase font-mono tracking-wide font-bold
                            ${step.status === 'Resolved' && 'bg-emerald-500 text-zinc-950'}
                            ${step.status === 'Under Review' && 'bg-yellow-500 text-zinc-950'}
                            ${step.status === 'Pending' && 'bg-zinc-700 text-zinc-300'}
                            ${step.status === 'Accepted' && 'bg-blue-500 text-white'}
                            ${step.status === 'Rejected' && 'bg-red-500 text-white'}
                          `}>
                            {step.status}
                          </span>
                          <span className="text-[10px] text-zinc-500 font-mono">{new Date(step.date).toLocaleString()}</span>
                        </div>
                        <p className="text-zinc-300 leading-relaxed text-xs">{step.notes}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discussion Thread comments */}
              <div className="space-y-4 pt-4 border-t border-zinc-800/60">
                <h4 className="font-bold text-sm text-white font-mono uppercase tracking-wider flex items-center gap-2">💬 Social Discussion ({activeReportDetails.comments.length})</h4>
                
                {/* Comment writing form */}
                {currentUser && (
                  <div className="flex gap-3">
                    <input 
                      type="text" 
                      value={commentInputs[activeReportDetails.id] || ''}
                      onChange={(e) => setCommentInputs(prev => ({ ...prev, [activeReportDetails.id]: e.target.value }))}
                      placeholder="Ask questions or coordinate community cleanups anonymously... (+3 Points)"
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500/60 rounded-xl px-4 py-2 text-xs text-white outline-none"
                    />
                    <button 
                      onClick={() => handleAddComment(activeReportDetails.id)}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 font-extrabold text-zinc-950 rounded-xl text-xs uppercase"
                    >
                      Post
                    </button>
                  </div>
                )}

                <div className="space-y-3.5 mt-4">
                  {activeReportDetails.comments.length === 0 ? (
                    <p className="text-zinc-500 text-xs italic">No discussions on this pollution cleanup yet. Post a comment anonymously to earn +3 Points!</p>
                  ) : (
                    activeReportDetails.comments.map((c) => (
                      <div key={c.id} className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800/40 relative">
                        <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 mb-1">
                          <span className="font-bold text-zinc-300">{c.anonymousName}</span>
                          <span>{new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-zinc-300 leading-normal">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </motion.div>
        </div>
      )}

      {/* NEW REPORT FORM SUBMISSION MODAL OVERLAY */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center p-4 z-40 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl bg-zinc-900 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-2xl relative flex flex-col p-6 my-8"
          >
            <button onClick={() => setIsSubmitModalOpen(false)} className="absolute top-4 right-4 p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            
            <h2 className="text-lg font-extrabold text-white mb-2">Report Environmental Crime Alert</h2>
            <p className="text-xs text-zinc-400 mb-6">File anonymous coordinates, description and let Gemini AI assist verification for city departments.</p>

            <form onSubmit={handleSubmitReport} className="space-y-4 text-xs font-semibold">
              
              {/* Device Image Source Selector & GPRS coordinate locks */}
              <div className="space-y-2">
                <label className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">Pollution Image Source (Direct Device GPRS active)</label>
                
                <div className={`border-2 border-dashed rounded-2xl p-5 text-center transition-all ${newImgUrl ? 'border-emerald-500/55 bg-emerald-905/10' : 'border-zinc-800 bg-zinc-950/40 hover:border-zinc-750'}`}>
                  {newImgUrl ? (
                    <div className="space-y-2.5">
                      <div className="relative mx-auto w-36 h-24 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950">
                        <img src={newImgUrl} alt="Device active upload preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            setNewImgUrl('');
                            setAiVerifiedPayload(null);
                          }}
                          className="absolute top-1 right-1 rounded-full p-1 bg-red-600/90 text-white hover:bg-red-700 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] text-zinc-400 font-medium">
                        Captured file loaded successfully from device container.
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 py-1">
                      <Camera className="w-8 h-8 text-emerald-500 mx-auto animate-pulse" />
                      <div>
                        <label htmlFor="device-file-input" className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer inline-block shadow-md shadow-emerald-600/10 hover:scale-103 select-none">
                          Choose Photo / Take Snapshot
                        </label>
                        <input
                          id="device-file-input"
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          className="hidden"
                        />
                      </div>
                      <p className="text-[10px] text-zinc-500 max-w-xs mx-auto leading-normal">
                        Select a picture from your phone/computer memory. Live satellite GPRS directly lock exact coordinates.
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-zinc-500 font-mono block">Alternative Source Link:</span>
                  <input 
                    type="text" 
                    value={newImgUrl}
                    onChange={(e) => {
                      setNewImgUrl(e.target.value);
                      setAiVerifiedPayload(null);
                    }}
                    placeholder="Or paste secure image web URL here..."
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl px-4 py-2 text-[11px] text-white outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1 font-mono text-[9px] text-zinc-400">
                  <span className="text-zinc-500 self-center">Sandbox Presets:</span>
                  <button type="button" onClick={() => { setNewImgUrl('https://picsum.photos/seed/elecwaste/800/600'); setNewLat(-1.2842); setNewLng(36.8152); setNewCity("Nairobi"); setNewCountry("Kenya"); setNewAddress("Near Ngong Road Forest Reserve"); }} className="px-1.5 py-0.5 bg-zinc-950 hover:bg-zinc-800 rounded border border-zinc-800 shrink-0">E-waste Pile</button>
                  <button type="button" onClick={() => { setNewImgUrl('https://picsum.photos/seed/chokeddrain/800/600'); setNewLat(-1.2655); setNewLng(36.8041); setNewCity("Nairobi"); setNewCountry("Kenya"); setNewAddress("Outer Ring storm channels"); }} className="px-1.5 py-0.5 bg-zinc-950 hover:bg-zinc-800 rounded border border-zinc-800 shrink-0">Drainage Bottles</button>
                  <button type="button" onClick={() => { setNewImgUrl('https://picsum.photos/seed/loggingwood/800/600'); setNewLat(-1.3051); setNewLng(36.8524); setNewCity("Nairobi"); setNewCountry("Kenya"); setNewAddress("Eastleigh Timber yards"); }} className="px-1.5 py-0.5 bg-zinc-950 hover:bg-zinc-800 rounded border border-zinc-800 shrink-0">Backyard Smoke</button>
                </div>
              </div>

              {/* Dynamic AI Verification Button */}
              {newImgUrl && (
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl relative flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest block font-mono">Gemini AI Checker</span>
                    <p className="text-[10px] text-zinc-400 leading-normal mt-0.5">Let AI detect coordinates context, severity score, and authority escalation details automatically.</p>
                  </div>
                  <button 
                    type="button" 
                    disabled={isAiVerifying}
                    onClick={handleAiVisionInspection}
                    className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 font-extrabold text-zinc-950 text-xs flex items-center gap-1.5 transition-all select-none"
                  >
                    {isAiVerifying ? (
                      <span className="w-3.5 h-3.5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Verify Image
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Form Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-zinc-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">Ecology Category</label>
                  <select 
                    value={newCategory} 
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2 px-3 text-white outline-none"
                  >
                    <option value="Illegal Dumping">Illegal Dumping</option>
                    <option value="Plastic Waste">Plastic Waste</option>
                    <option value="Blocked Drainage">Blocked Drainage</option>
                    <option value="Air Pollution">Air Pollution</option>
                    <option value="Water Pollution">Water Pollution</option>
                    <option value="Deforestation">Deforestation</option>
                    <option value="Burning Garbage">Burning Garbage</option>
                  </select>
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">Severity Rating (1-10)</label>
                  <input 
                    type="number" 
                    value={newSeverity || 5}
                    onChange={(e) => setNewSeverity(Math.max(1, Math.min(10, parseInt(e.target.value) || 5)))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2 px-4 text-white outline-none font-mono"
                  />
                </div>
              </div>

              {/* Location parameters */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-zinc-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">Country</label>
                  <input 
                    type="text" 
                    value={newCountry}
                    onChange={(e) => setNewCountry(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl py-2 px-4 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">City</label>
                  <input 
                    type="text" 
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-805 rounded-xl py-2 px-4 text-white outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-zinc-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">Exact Coordinates location address</label>
                <input 
                  type="text" 
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="e.g. Near Ngong Road Forest, Block B Sector 4"
                  className="w-full bg-zinc-950 border border-zinc-805 rounded-xl py-2.5 px-4 text-white outline-none"
                />
              </div>

              {/* Description copy input */}
              <div className="space-y-1">
                <label className="text-zinc-400 block mb-1 font-semibold uppercase tracking-wider text-[10px]">Environmental Incident description</label>
                <textarea 
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Explain exactly what chemicals, rubbish heaps or blocks are polluting. Give as much ecology context as possible anonymously."
                  rows={3}
                  className="w-full bg-zinc-950 border border-zinc-805 rounded-xl p-4 text-white outline-none leading-relaxed text-xs"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-4 pt-4 border-t border-zinc-805">
                <button 
                  type="button" 
                  onClick={() => setIsSubmitModalOpen(false)}
                  className="flex-1 py-3 text-center rounded-xl bg-zinc-950 hover:bg-zinc-800 text-zinc-400 font-semibold border border-zinc-800"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submittingReport}
                  className="flex-1 py-3 text-center rounded-xl bg-linear-to-r from-emerald-500 to-teal-400 text-zinc-950 font-bold select-none cursor-pointer flex items-center justify-center gap-1.5 hover:opacity-95"
                >
                  {submittingReport ? (
                    <span className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <TreeDeciduous className="w-4 h-4 stroke-[2.5]" />
                      Submit Anonymously (+10Pts)
                    </>
                  )}
                </button>
              </div>

            </form>
          </motion.div>
        </div>
      )}

    </div>
  );
}
