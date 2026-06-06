import { redirect } from "next/navigation";
import { AlertCircle, ExternalLink, LogOut } from "lucide-react";
import { updateBookingAction, updateContactAction } from "@/app/admin/actions";
import { logoutAdminAction } from "@/app/admin/login/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getAdminSession } from "@/lib/admin-auth";
import { listBookings, listContactRequests, isDatabaseConfigured } from "@/lib/db";
import { money } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const publicOrigin = "https://greatcomfortservices.com";

function dateTime(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function statusBadge(status: string) {
  const className = status.includes("confirm")
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : status.includes("quote")
      ? "border-amber-200 bg-amber-50 text-amber-700"
      : status === "cancelled" || status === "closed"
        ? "border-slate-200 bg-slate-50 text-slate-500"
        : "border-blue-200 bg-blue-50 text-blue-700";

  return (
    <Badge variant="outline" className={className}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  if (!isDatabaseConfigured()) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <Alert>
          <AlertCircle className="size-4" />
          <AlertTitle>Database is not configured</AlertTitle>
          <AlertDescription>Add `DATABASE_URL` before using the admin dashboard.</AlertDescription>
        </Alert>
      </main>
    );
  }

  const [bookings, contacts] = await Promise.all([listBookings(50), listContactRequests(50)]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-[#b8902e]">Admin</p>
          <h1 className="mt-1 text-4xl font-black text-[#0a2647]">Operations dashboard</h1>
          <p className="mt-3 max-w-2xl text-slate-600">View new bookings, update statuses, set quote overrides, and track callback requests.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-emerald-700">
            Signed in as {session.email}
          </Badge>
          <form action={logoutAdminAction}>
            <Button type="submit" variant="outline">
              <LogOut className="size-4" />
              Sign out
            </Button>
          </form>
        </div>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Bookings</CardTitle>
            <CardDescription>Recent booking requests saved in Neon.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trip</TableHead>
                  <TableHead>Passenger</TableHead>
                  <TableHead>Trip details</TableHead>
                  <TableHead>Estimate</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="min-w-72">Update</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const details = booking.details ?? {};
                  const pickup = details.pickupLocation || details.shortStartPoint || "No pickup";
                  const dropoff = details.dropoffAddress || details.shortDestination || "No drop-off";

                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="align-top">
                        <div className="font-black text-[#0a2647]">{booking.trip_id}</div>
                        <div className="mt-1 text-xs text-slate-500">{dateTime(booking.created_at)}</div>
                      </TableCell>
                      <TableCell className="align-top">
                        <div className="font-semibold">
                          {booking.passenger_first_name} {booking.passenger_last_name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">{booking.passenger_phone}</div>
                        {booking.passenger_email ? <div className="text-xs text-slate-500">{booking.passenger_email}</div> : null}
                      </TableCell>
                      <TableCell className="max-w-sm align-top">
                        <div className="font-semibold text-slate-800">{booking.vehicle_label}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          {booking.booking_type} / {booking.trip_type} / {booking.passengers} pax
                        </div>
                        <Separator className="my-2" />
                        <div className="text-xs text-slate-600">
                          <div>From: {String(pickup)}</div>
                          <div>To: {String(dropoff)}</div>
                        </div>
                      </TableCell>
                      <TableCell className="align-top">
                        <div className="font-black text-[#0a2647]">{booking.needs_manual_quote ? "Quote needed" : money(booking.estimate_cents)}</div>
                        <div className="mt-1 text-xs text-slate-500">
                          {booking.total_miles ?? "0"} mi / {booking.waiting_hours ?? "0"} wait hrs
                        </div>
                      </TableCell>
                      <TableCell className="align-top">{statusBadge(booking.status)}</TableCell>
                      <TableCell className="align-top">
                        <form action={updateBookingAction} className="grid gap-2">
                          <input type="hidden" name="id" value={booking.id} />
                          <Select name="status" defaultValue={booking.status}>
                            <SelectTrigger className="h-9 w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending_confirmation">Pending confirmation</SelectItem>
                              <SelectItem value="pending_quote">Pending quote</SelectItem>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                          <div className="flex gap-2">
                            <Input name="quoteDollars" type="number" min="0" step="0.01" placeholder="Override quote $" className="h-9" />
                            <Button type="submit" className="h-9 bg-[#0a2647] text-white hover:bg-[#133a62]">
                              Save
                            </Button>
                          </div>
                        </form>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {bookings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-8 text-center text-slate-500">
                      No bookings yet.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Callback requests</CardTitle>
            <CardDescription>Contact form submissions saved in Neon.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Created</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="min-w-56">Update</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="align-top text-sm text-slate-500">{dateTime(request.created_at)}</TableCell>
                    <TableCell className="align-top">
                      <div className="font-semibold">
                        {request.first_name} {request.last_name}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">{request.phone}</div>
                      <div className="text-xs text-slate-500">{request.email}</div>
                    </TableCell>
                    <TableCell className="max-w-md align-top text-sm text-slate-600">{request.reason}</TableCell>
                    <TableCell className="align-top">{statusBadge(request.status)}</TableCell>
                    <TableCell className="align-top">
                      <form action={updateContactAction} className="flex gap-2">
                        <input type="hidden" name="id" value={request.id} />
                        <Select name="status" defaultValue={request.status}>
                          <SelectTrigger className="h-9 w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">New</SelectItem>
                            <SelectItem value="contacted">Contacted</SelectItem>
                            <SelectItem value="booked">Booked</SelectItem>
                            <SelectItem value="closed">Closed</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button type="submit" className="h-9 bg-[#0a2647] text-white hover:bg-[#133a62]">
                          Save
                        </Button>
                      </form>
                    </TableCell>
                  </TableRow>
                ))}
                {contacts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-slate-500">
                      No callback requests yet.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Button asChild variant="outline">
          <a href={publicOrigin} target="_blank" rel="noreferrer">
            Open public site
            <ExternalLink className="size-4" />
          </a>
        </Button>
      </div>
    </main>
  );
}
