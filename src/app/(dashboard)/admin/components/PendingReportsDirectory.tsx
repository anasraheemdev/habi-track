'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Loader2, UserX, Clock, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface PendingSalik {
    id: string;
    full_name: string;
    avatar_url: string;
    murabbi_name: string | null;
    university: string;
}

export function PendingReportsDirectory() {
    const [pendingSaliks, setPendingSaliks] = useState<PendingSalik[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        const fetchPending = async () => {
            const today = new Date().toISOString().split('T')[0];

            // 1. Fetch all saliks and their murabbis
            const { data: saliksData, error: saliksError } = await supabase
                .from('profiles')
                .select(`
                    id, full_name, avatar_url, university,
                    salik_murabbi_map!salik_murabbi_map_salik_id_fkey(
                        murabbi:profiles!salik_murabbi_map_murabbi_id_fkey(full_name)
                    )
                `)
                .eq('role', 'salik');

            if (saliksError) {
                console.error("Fetch Pending Saliks Error:", saliksError);
                setLoading(false);
                return;
            }

            // 2. Fetch today's reports
            const { data: reportsData, error: reportsError } = await supabase
                .from('daily_reports')
                .select('salik_id')
                .eq('report_date', today);

            if (reportsError) {
                console.error("Fetch Reports Error:", reportsError);
                setLoading(false);
                return;
            }

            const submittedIds = new Set(reportsData?.map(r => r.salik_id) || []);

            // 3. Filter and map
            const filtered = (saliksData || [])
                .filter(s => !submittedIds.has(s.id))
                .map((s: any) => ({
                    id: s.id,
                    full_name: s.full_name,
                    avatar_url: s.avatar_url,
                    university: s.university || 'N/A',
                    murabbi_name: s.salik_murabbi_map?.[0]?.murabbi?.full_name || null
                }));

            setPendingSaliks(filtered);
            setLoading(false);
        };

        fetchPending();
    }, [supabase]);

    if (loading) return (
        <Card className="border border-white/20 dark:border-white/5 premium-shadow glass-panel bg-card/40 mt-6 h-[300px] flex items-center justify-center">
            <Loader2 className="animate-spin text-primary h-8 w-8" />
        </Card>
    );

    return (
        <Card className="border border-white/20 dark:border-white/5 premium-shadow glass-panel bg-card/40 mt-6 overflow-hidden">
            <CardHeader className="pb-3 border-b border-white/10 bg-white/5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                            <AlertTriangle size={20} />
                        </div>
                        <div>
                            <CardTitle className="text-xl font-bold">Today's Missed Reports</CardTitle>
                            <CardDescription className="text-xs">Seekers who haven't checked in yet.</CardDescription>
                        </div>
                    </div>
                    <Badge variant="outline" className="text-amber-500 border-amber-500/30 bg-amber-500/5">
                        {pendingSaliks.length} Pending
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
                    <AnimatePresence mode="popLayout">
                        {pendingSaliks.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-0 divide-x divide-y divide-white/5">
                                {pendingSaliks.map((salik, idx) => (
                                    <motion.div
                                        key={salik.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="p-5 hover:bg-white/5 transition-all group cursor-default"
                                    >
                                        <div className="flex items-start gap-4">
                                            <Avatar className="w-12 h-12 border-2 border-white/10 shadow-lg">
                                                <AvatarImage src={salik.avatar_url} />
                                                <AvatarFallback className="bg-amber-500/10 text-amber-500 font-bold">
                                                    {salik.full_name?.charAt(0) || 'S'}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="font-bold text-sm truncate group-hover:text-amber-500 transition-colors">
                                                    {salik.full_name}
                                                </h3>
                                                <p className="text-[11px] text-muted-foreground truncate mb-2">
                                                    {salik.university}
                                                </p>
                                                
                                                <div className="flex flex-col gap-1.5 pt-2 border-t border-white/5">
                                                    <div className="flex items-center gap-2">
                                                        <Clock size={12} className="text-muted-foreground" />
                                                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Status: </span>
                                                        <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">Not Submitted</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <UserX size={12} className="text-primary/70" />
                                                        <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Mentor: </span>
                                                        <span className="text-[10px] font-bold text-foreground">
                                                            {salik.murabbi_name || 'Unassigned'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <motion.div 
                                                whileHover={{ x: 3 }}
                                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <ArrowRight size={16} className="text-amber-500" />
                                            </motion.div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-12 text-center flex flex-col items-center gap-3">
                                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                    <Clock size={32} />
                                </div>
                                <div>
                                    <p className="font-bold text-lg">All caught up!</p>
                                    <p className="text-sm text-muted-foreground">Every Salik has submitted their report for today.</p>
                                </div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            </CardContent>
        </Card>
    );
}
