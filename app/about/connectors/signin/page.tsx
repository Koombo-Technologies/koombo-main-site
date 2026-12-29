import { redirect } from 'next/navigation';

export default function ConnectorSignInRedirectPage() {
  redirect('/lister/connectors/signin');
}
