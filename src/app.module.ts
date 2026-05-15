import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { BackOfficeModule } from './modules/back-office/back.office.module';
import { UserModule } from './modules/user/user.module';
import { SalesModule } from './modules/sales/sales.module';
import { LinksModule } from './modules/links/links.module';
import { AbandonmentModule } from './modules/abandonment/abandonment.module';
import { TransactionModule } from './modules/transaction/transaction.module';
import { WalletModule } from './modules/wallet/wallet.module';
import { WebhookModule } from './modules/webhook/webhook.module';
import { CheckoutModule } from './modules/checkout/checkout.module';
import { AddressModule } from './modules/address/address.module';
import { BusinessModule } from './modules/business/business.module';
import { AdminModule } from './modules/admin/admin.module';
import { TaxTableModule } from './modules/tax-tables/tax-tables.module';
import { SseEventsModule } from './modules/sse-event/sse-event.module';
import { JobsModule } from './modules/cron-jobs/jobs.module';
// import { SqsListenerService } from './services/sqs/sqs-listener.service';

@Module({
  imports: [
    ConfigModule.forRoot(),
    AuthModule,
    BackOfficeModule,
    UserModule,
    SalesModule,
    LinksModule,
    AbandonmentModule,
    AddressModule,
    AdminModule,
    TransactionModule,
    TaxTableModule,
    BusinessModule,
    WalletModule,
    WebhookModule,
    CheckoutModule,
    SseEventsModule,
    JobsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // SqsListenerService, //TODO: disabled
  ],
})
export class AppModule {}
