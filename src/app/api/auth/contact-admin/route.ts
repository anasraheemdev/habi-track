import { NextResponse } from 'next/server';
import { createAdminSupabaseClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { full_name, email, mobile, university, degree, murabbi_name, role } = body;

        if (!full_name || !email || !mobile || !university || !degree || !role) {
            return NextResponse.json({ error: 'All required fields must be filled' }, { status: 400 });
        }

        const supabase = await createAdminSupabaseClient();

        // 1. Store the request in a new table 'invite_requests' (optional but good for tracking)
        // Check if table exists, if not, we might just log it or send email
        const { error: dbError } = await supabase
            .from('invite_requests')
            .insert({
                full_name,
                email,
                mobile_number: mobile,
                university,
                degree,
                murabbi_name: role === 'salik' ? murabbi_name : null,
                requested_role: role,
                status: 'pending',
                created_at: new Date().toISOString(),
            });

        if (dbError) {
            console.error('Database error storing invite request:', dbError);
            // If table doesn't exist, we'll just proceed to email
        }

        // 2. Send email to Admin
        // For now, we'll log it. Once RESEND_API_KEY is provided, we can use it.
        const resendApiKey = process.env.RESEND_API_KEY;
        if (resendApiKey) {
            try {
                const response = await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${resendApiKey}`,
                    },
                    body: JSON.stringify({
                        from: 'HabiTrack <system@habitrack.ai>',
                        to: ['admin@habitrack.ai'], // Replace with actual admin email if known
                        subject: `New Access Request: ${full_name} (${role})`,
                        html: `
                            <h2>New HabiTrack Access Request</h2>
                            <p><strong>Name:</strong> ${full_name}</p>
                            <p><strong>Email:</strong> ${email}</p>
                            <p><strong>Mobile:</strong> ${mobile}</p>
                            <p><strong>Role Requested:</strong> ${role}</p>
                            <p><strong>University:</strong> ${university}</p>
                            <p><strong>Degree:</strong> ${degree}</p>
                            ${role === 'salik' ? `<p><strong>Murabbi Name:</strong> ${murabbi_name}</p>` : ''}
                            <p>Sent at: ${new Date().toLocaleString()}</p>
                        `,
                    }),
                });
                if (!response.ok) {
                    console.error('Resend API error:', await response.text());
                }
            } catch (emailErr) {
                console.error('Failed to send admin notification email:', emailErr);
            }
        }

        // 3. Log Activity
        await supabase.from('activity_logs').insert({
            action: 'INVITE_REQUESTED',
            details: `User ${full_name} (${email}) requested access as ${role}`,
        });

        return NextResponse.json({ message: 'Request sent successfully' });

    } catch (error) {
        console.error('Contact admin API error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
