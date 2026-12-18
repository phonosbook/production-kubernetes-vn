---
title: "CHAPTER 11 — Dịch vụ nền tảng xây dựng"
---

# CHAPTER 11 — Dịch vụ nền tảng xây dựng

Dịch vụ nền tảng là những thành phần được cài đặt để thêm các tính năng cho nền tảng ứng dụng. Chúng thường được triển khai dưới dạng khối lượng công việc được đóng gói trong một số Vùng tên `*-system` và được duy trì bởi nhóm kỹ thuật nền tảng. Các dịch vụ nền tảng này khác với khối lượng công việc do người thuê nền tảng quản lý, được duy trì bởi các nhóm phát triển ứng dụng.

Hệ sinh thái gốc trên nền tảng đám mây rất phong phú với các dự án mà bạn có thể sử dụng như một phần của nền tảng ứng dụng của mình. Ngoài ra, có rất nhiều nhà cung cấp sẵn lòng cung cấp các giải pháp dịch vụ nền tảng.  Sử dụng chúng ở bất cứ nơi nào chúng vượt qua được phân tích lợi ích chi phí. Họ thậm chí có thể đưa bạn đến tận đích nền tảng ứng dụng của bạn.  Nhưng chúng tôi nhận thấy rằng người dùng doanh nghiệp sử dụng nền tảng dựa trên Kubernetes thường xây dựng các thành phần tùy chỉnh. Bạn có thể phải tích hợp nền tảng dựa trên Kubernetes của mình với một số hệ thống nội bộ hiện có.  Bạn có thể có một số yêu cầu khối lượng công việc phức tạp, đặc biệt cần đáp ứng. Bạn có thể phải giải quyết một số trường hợp đặc biệt không phổ biến hoặc cụ thể đối với nhu cầu kinh doanh của bạn.  Dù trong trường hợp nào, chương này cũng đề cập chi tiết về việc mở rộng nền tảng ứng dụng của bạn bằng các giải pháp tùy chỉnh để lấp đầy những khoảng trống này. Trọng tâm của khái niệm xây dựng các dịch vụ nền tảng tùy chỉnh này là nỗ lực loại bỏ sự vất vả của con người. Có nhiều thứ hơn là chỉ tự động hóa. Tự động hóa là nền tảng nhưng việc tích hợp các thành phần tự động hóa mới là vữa. Sự tương tác trơn tru, đáng tin cậy của các hệ thống vừa là thách thức vừa quan trọng.  Khái niệm phần mềm dựa trên API này rất mạnh mẽ vì nó thúc đẩy sự tích hợp của các hệ thống phần mềm. Đây là một phần lý do tại sao Kubernetes lại được áp dụng rộng rãi như vậy: nó cho phép hoạt động dựa trên API cho toàn bộ nền tảng của bạn mà không cần phải xây dựng và hiển thị API cho mọi phần mềm bạn thêm vào nền tảng của mình.  Phần mềm này có thể tận dụng API Kubernetes bằng cách quản lý tài nguyên cốt lõi hoặc thêm tài nguyên tùy chỉnh để thể hiện trạng thái của các đối tượng mới. Nếu chúng tôi tuân theo các mô hình tự động hóa tích hợp này khi xây dựng nền tảng của mình dịch vụ, chúng tôi sẵn sàng xóa bỏ công sức to lớn của con người.  Và nếu thành công trong nỗ lực này, chúng ta sẽ mở ra những cơ hội lớn hơn cho sự đổi mới, phát triển và thăng tiến.

Trong chương này, chúng ta sẽ đề cập đến cách mở rộng mặt phẳng điều khiển Kubernetes. Chúng tôi đang sử dụng các mẫu kỹ thuật hiệu quả được Kubernetes sử dụng và sử dụng các mẫu tương tự đó để xây dựng trên các hệ thống đó. Chúng ta sẽ dành phần lớn thời gian của chương này để khám phá các toán tử Kubernetes, mẫu thiết kế và các trường hợp sử dụng cũng như cách phát triển chúng. Tuy nhiên, điều quan trọng là trước tiên chúng ta phải tìm hiểu các điểm mở rộng của Kubernetes để có thể duy trì cái nhìn tổng thể về việc xây dựng các dịch vụ nền tảng. Điều quan trọng là chúng ta phải có bối cảnh rõ ràng và áp dụng các giải pháp hài hòa với hệ thống rộng lớn hơn.  Cuối cùng, chúng ta sẽ xem xét cách có thể mở rộng bộ điều khiển Kubernetes quan trọng nhất trong hệ sinh thái: bộ lập lịch. **Điểm mở rộng** Kubernetes là một hệ thống có khả năng mở rộng tuyệt vời. Đây chắc chắn là một trong những tính năng mạnh mẽ nhất của nó. Một lỗi nghiêm trọng phổ biến trong phát triển phần mềm là cố gắng thêm các tính năng để đáp ứng mọi trường hợp sử dụng có thể tưởng tượng được. Hệ thống có thể nhanh chóng trở thành một mê cung các lựa chọn với những con đường dẫn đến kết quả không rõ ràng.  Hơn nữa, nó thường trở nên không ổn định khi sự phụ thuộc bên trong tăng lên và các kết nối dễ vỡ giữa các thành phần của hệ thống làm xói mòn độ tin cậy. Có lý do chính đáng đằng sau những nguyên lý trung tâm của triết lý Unix để làm tốt một việc và làm cho nó có thể tương tác được.  Kubernetes không bao giờ có thể đáp ứng mọi yêu cầu mà người dùng có thể gặp phải trong khi sắp xếp khối lượng công việc trong vùng chứa của họ. Đó sẽ là một hệ thống không thể xây dựng được. Các chức năng cốt lõi mà nó cung cấp đã đủ thách thức. Như vậy, Kubernetes là một hệ thống phần mềm phân tán tương đối phức tạp, ngay cả với một số mối quan tâm khá hẹp.  Nó không bao giờ có thể đáp ứng mọi yêu cầu và cũng không cần phải làm vậy vì nó cung cấp các điểm mở rộng cho phép đáp ứng các nhu cầu chuyên biệt bằng các giải pháp chuyên biệt có thể được tích hợp dễ dàng. Nó có thể được mở rộng và tùy chỉnh để đáp ứng hầu như mọi yêu cầu mà bạn có thể có.

Bối cảnh của cái mà chúng tôi gọi là tiện ích mở rộng plug-in đáp ứng các giao diện đã xác định với Kubernetes phần lớn được đề cập ở những phần khác trong cuốn sách này, cũng như một số giải pháp tiện ích mở rộng webhook phổ biến. Chúng tôi trình bày một bản đánh giá nhanh về những điều này ở đây để vẽ nên một bức tranh xung quanh chủ đề mở rộng toán tử, đó là nơi chúng tôi sẽ dành thời gian đáng kể trong chương này.

**Tiện ích mở rộng trình cắm** Đây là một lớp tiện ích mở rộng thường giúp tích hợp Kubernetes với các hệ thống liền kề quan trọng và thường cần thiết để chạy khối lượng công việc trên Kubernetes. Chúng là các thông số kỹ thuật mà các bên thứ ba có thể sử dụng để triển khai giải pháp, thay vì tự triển khai:

*Mạng* Giao diện mạng container (CNI) xác định giao diện phải được plugin đáp ứng để cung cấp mạng cho các container kết nối.  Có nhiều plug-in tồn tại để đáp ứng yêu cầu này nhưng tất cả chúng đều phải đáp ứng CNI. Chủ đề này được đề cập trong Chương 5.

*Lưu trữ* Giao diện lưu trữ vùng chứa (CSI) cung cấp một hệ thống để hiển thị các hệ thống lưu trữ cho khối lượng công việc được chứa trong vùng chứa.  Một lần nữa, có nhiều plugin âm lượng khác nhau cung cấp dung lượng lưu trữ từ các nhà cung cấp khác nhau.  Chủ đề này được khám phá trong Chương 4.

*Thời gian chạy vùng chứa* Giao diện thời gian chạy vùng chứa (CRI) xác định tiêu chuẩn cho các hoạt động cần được thực hiện trong thời gian chạy vùng chứa sao cho kubelet không quan tâm thời gian chạy nào đang được sử dụng. Docker trong lịch sử là phổ biến nhất, nhưng hiện nay có những thứ khác với thế mạnh riêng đã trở nên phổ biến. Chúng tôi thảo luận chi tiết về chủ đề này trong Chương 3.

*Thiết bị* Khung plug-in thiết bị Kubernetes cho phép khối lượng công việc truy cập vào các thiết bị trên các nút cơ bản. Ví dụ phổ biến nhất về điều này mà chúng tôi tìm thấy trong lĩnh vực này là dành cho các đơn vị xử lý đồ họa (GPU) được sử dụng bởi khối lượng công việc tính toán chuyên sâu. Nhóm nút thường được thêm vào cụm dành cho các nút có các thiết bị chuyên dụng này, cho phép phân công khối lượng công việc cho chúng. Xem Chương 2 để biết thêm về chủ đề này.

Việc phát triển các plug-in này thường được thực hiện bởi các nhà cung cấp hỗ trợ hoặc bán các sản phẩm được tích hợp. Theo kinh nghiệm của chúng tôi, rất hiếm khi tìm thấy các nhà phát triển nền tảng xây dựng các giải pháp tùy chỉnh trong lĩnh vực này.  Thay vào đó, vấn đề thường là đánh giá các lựa chọn có sẵn và tận dụng những lựa chọn đáp ứng yêu cầu của bạn.

### Tiện ích mở rộng Webhook

Tiện ích mở rộng Webhook hoạt động như một máy chủ phụ trợ để máy chủ API Kubernetes gọi để thực hiện các phiên bản tùy chỉnh của chức năng API cốt lõi.  Có một số bước mà mỗi yêu cầu phải trải qua khi đến máy chủ API. Khách hàng được xác thực để đảm bảo họ được phép truy cập (AuthN).  API kiểm tra để đảm bảo khách hàng được phép thực hiện hành động mà họ yêu cầu (AuthZ). Máy chủ API thay đổi tài nguyên theo yêu cầu của các plug-in tuyển sinh đã bật. Lược đồ tài nguyên được xác thực và mọi xác thực chuyên biệt hoặc tùy chỉnh đều được thực hiện bằng cách xác thực kiểm soát tiếp nhận.  Hình 11-1 minh họa mối quan hệ giữa các máy khách, API Kubernetes và các tiện ích mở rộng webhook được API tận dụng.

**Points of Extension** **|** **315**

**Tiện ích mở rộng xác thực** Các tiện ích mở rộng xác thực, chẳng hạn như OpenID Connect (OIDC), cung cấp cơ hội giảm tải nhiệm vụ xác thực các yêu cầu đến máy chủ API. Chủ đề này được đề cập sâu hơn trong Chương 10.

Bạn cũng có thể yêu cầu máy chủ API gọi webhook để ủy quyền các hành động mà người dùng được xác thực có thể thực hiện trên tài nguyên. Đây là một cách triển khai không phổ biến vì Kubernetes đã tích hợp sẵn hệ thống Kiểm soát truy cập dựa trên vai trò có khả năng hoạt động. Tuy nhiên, nếu bạn thấy hệ thống này không phù hợp vì bất kỳ lý do gì thì bạn có sẵn tùy chọn này.

**Kiểm soát tuyển sinh** Kiểm soát nhập học là một điểm mở rộng đặc biệt hữu ích và được sử dụng rộng rãi. Nếu đang sử dụng, khi một yêu cầu được gửi đến máy chủ API để thực hiện một hành động, máy chủ API sẽ gọi mọi webhook tiếp nhận hiện hành theo cấu hình webhook tuyển sinh xác thực và thay đổi. Chủ đề này được đề cập trong Chương 8.

![Hình](/img/p338-92.jpg)

*Hình 11-1. Tiện ích mở rộng Webhook là các máy chủ phụ trợ được máy chủ API* *Kubernetes tận dụng.*

### Phần mở rộng toán tử

Các nhà khai thác là khách hàng của máy chủ API, trái ngược với các webhooks phụ trợ.  Như được hiển thị trong Hình 11-2, người vận hành phần mềm tương tác với tư cách là khách hàng của API Kubernetes, giống như người vận hành con người. Những toán tử phần mềm này thường được gọi là *Người vận hành Kubernetes* và tuân theo mẫu toán tử được ghi lại chính thức. Mục đích chính của họ là giảm bớt công sức cho người vận hành và thực hiện các hoạt động thay mặt họ. Các phần mở rộng toán tử này tuân theo các nguyên tắc kỹ thuật tương tự như các thành phần cốt lõi của mặt phẳng điều khiển Kubernetes.  Khi phát triển các tiện ích mở rộng toán tử dưới dạng dịch vụ nền tảng, hãy coi chúng như các tiện ích mở rộng tùy chỉnh của mặt phẳng điều khiển cho nền tảng ứng dụng của bạn.

![Hình](/img/p339-93.jpg)

*Hình 11-2. Tiện ích mở rộng toán tử là ứng dụng khách của máy chủ API Kubernetes.*

## Mẫu toán tử

Bạn có thể nói rằng mẫu toán tử tập trung vào việc mở rộng Kubernetes bằng Kubernetes. Chúng tôi tạo tài nguyên Kubernetes mới và phát triển bộ điều khiển Kubernetes để điều hòa trạng thái được xác định trong chúng.  Chúng tôi sử dụng tài nguyên Kubernetes được gọi là Định nghĩa tài nguyên tùy chỉnh (CRD) để xác định tài nguyên mới của mình.  Các CRD này tạo ra các loại API mới và cho API Kubernetes biết cách xác thực các đối tượng mới này.  Sau đó, chúng tôi sử dụng các nguyên tắc và thiết kế tương tự giúp bộ điều khiển Kubernetes hoạt động hiệu quả và sử dụng những nguyên tắc đó để xây dựng phần mở rộng phần mềm cho hệ thống. Đây là hai cơ chế cốt lõi mà chúng tôi sử dụng khi xây dựng toán tử: tài nguyên tùy chỉnh và bộ điều khiển. Khái niệm toán tử được Brandon Phillips, một trong những người sáng lập CoreOS, đưa ra vào tháng 11 năm 2016. Định nghĩa ban đầu này về toán tử là toán tử là bộ điều khiển dành riêng cho ứng dụng, quản lý một ứng dụng có trạng thái phức tạp. Đây vẫn là một định nghĩa rất hữu ích nhưng đã được mở rộng phần nào trong những năm qua đến mức các tài liệu Kubernetes hiện phân loại bất kỳ bộ điều khiển nào sử dụng CRD làm toán tử. Định nghĩa tổng quát hơn này là định nghĩa chúng ta sẽ sử dụng khi áp dụng cho các dịch vụ nền tảng xây dựng.  Các dịch vụ nền tảng của bạn có thể không phải là “các ứng dụng có trạng thái phức tạp” nhưng vẫn có thể hưởng lợi từ việc sử dụng mẫu toán tử mạnh mẽ này.

Phần sau đây sẽ xem xét các bộ điều khiển Kubernetes, cung cấp mô hình cho chức năng mà chúng ta sẽ sử dụng trong bộ điều khiển tùy chỉnh của mình. Sau đó, chúng tôi sẽ kiểm tra các tài nguyên tùy chỉnh lưu trữ trạng thái mong muốn và trạng thái hiện có mà bộ điều khiển của chúng tôi điều chỉnh cho chúng tôi.

### Bộ điều khiển Kubernetes

Các tính năng và chức năng cốt lõi của Kubernetes được cung cấp bởi bộ điều khiển. Họ xem các loại tài nguyên và phản hồi lại việc tạo, thay đổi và xóa tài nguyên bằng cách đáp ứng trạng thái mong muốn đó. Ví dụ: có một bộ điều khiển đi kèm với trình quản lý bộ điều khiển kube để theo dõi các loại tài nguyên ReplicaSet.  Khi một

**The Operator Pattern** **|** **317**

ReplicaSet được tạo, bộ điều khiển sẽ tạo một số Pod giống hệt nhau—nhiều như được xác định bởi trường `replicas` trong ReplicaSet. Sau đó, tại một thời điểm nào đó, nếu bạn thay đổi giá trị đó, bộ điều khiển sẽ tạo hoặc xóa Pod để đáp ứng trạng thái mong muốn mới.

Cơ chế theo dõi này là trung tâm chức năng của tất cả các bộ điều khiển Kubernetes. Đây là một tính năng etcd được máy chủ API Kubernetes hiển thị cho các bộ điều khiển cần phản hồi với những thay đổi về tài nguyên. Bộ điều khiển giữ kết nối mở với máy chủ API, cho phép máy chủ API thông báo cho bộ điều khiển khi có thay đổi xảy ra đối với tài nguyên mà nó quan tâm hoặc quản lý.

Điều này cho phép hành vi rất mạnh mẽ. Người dùng có thể khai báo trạng thái mong muốn của hệ thống bằng cách gửi các bản kê khai tài nguyên.  Bộ điều khiển chịu trách nhiệm hoàn thành trạng thái mong muốn sẽ được thông báo và bắt đầu làm việc để làm cho trạng thái hiện tại khớp với trạng thái mong muốn đã khai báo. Hơn nữa, ngoài việc người dùng gửi bảng kê khai, người kiểm soát cũng có thể thực hiện tương tự, từ đó kích hoạt các hoạt động trong các bộ điều khiển khác. Bằng cách này, bạn sẽ có được một hệ thống bộ điều khiển có thể cung cấp chức năng phức tạp, ổn định và đáng tin cậy. Một tính năng quan trọng của các bộ điều khiển này là nếu chúng không thể đáp ứng trạng thái mong muốn do một số trở ngại, chúng sẽ tiếp tục thử trên một vòng lặp vô hạn. Khoảng thời gian giữa các lần cố gắng hoàn thành trạng thái mong muốn có thể tăng theo thời gian để tải quá mức không được đặt lên hệ thống, nhưng hãy thử. Điều này cung cấp một hành vi tự phục hồi cực kỳ quan trọng trong các hệ thống phân tán phức tạp như thế này. Ví dụ: bộ lập lịch chịu trách nhiệm gán Pod cho các nút trong cụm. Bộ lập lịch chỉ là một bộ điều khiển Kubernetes khác, có nhiệm vụ đặc biệt quan trọng và liên quan. Nếu không có đủ tài nguyên điện toán cho một hoặc nhiều Pod, chúng sẽ chuyển sang trạng thái “Đang chờ xử lý” và bộ lập lịch sẽ tiếp tục cố gắng lên lịch cho Pod trong một khoảng thời gian nào đó. Như vậy, nếu tài nguyên máy tính giải phóng hoặc được thêm vào bất kỳ lúc nào, Pod sẽ được lên lịch và chạy. Vì vậy, nếu một khối lượng công việc hàng loạt khác hoàn thành và tài nguyên được giải phóng hoặc nếu trình chia tỷ lệ tự động của cụm thêm một số nút công nhân, thì Pod đang chờ xử lý sẽ được chỉ định mà không cần thêm hành động nào từ người vận hành.

Để tuân theo mẫu toán tử để xây dựng tiện ích mở rộng cho nền tảng ứng dụng của bạn, bạn cần phải sử dụng các nguyên tắc thiết kế sau được bộ điều khiển Kubernetes sử dụng: (1) xem tài nguyên trong API Kubernetes để nhận thông báo khi xảy ra thay đổi đối với trạng thái mong muốn và (2) nỗ lực điều hòa trạng thái hiện tại và trạng thái mong muốn trên một vòng lặp không kết thúc.

### Tài nguyên tùy chỉnh

Một trong những tính năng quan trọng nhất của Kubernetes API là khả năng mở rộng các loại tài nguyên mà nó sẽ nhận dạng. Nếu bạn gửi CRD hợp lệ, bạn sẽ ngay lập tức có loại API tùy chỉnh mới theo ý mình. CRD chứa tất cả các trường mà bạn sẽ cần trong tài nguyên tùy chỉnh của bạn cả ở `spec` nơi bạn sẽ cung cấp trạng thái mong muốn cho tài nguyên của mình và trong `status` nơi bạn có thể ghi lại thông tin quan trọng về trạng thái hiện có được quan sát.

Trước khi đi sâu hơn vào chủ đề này, hãy xem xét ngắn gọn các tài nguyên của Kubernetes. Chúng ta sẽ nói rất nhiều về tài nguyên trong chương này, vì vậy điều quan trọng là phải đảm bảo chúng ta hiểu rõ về chủ đề này. Khi nói về *tài nguyên* trong Kubernetes, chúng ta đang đề cập đến các đối tượng được sử dụng để ghi lại trạng thái.  Một ví dụ về tài nguyên chung là tài nguyên Pod. Khi tạo một tệp kê khai Pod, bạn đang xác định các thuộc tính của nội dung sẽ trở thành tài nguyên Pod.  Khi bạn gửi nó đến máy chủ API bằng `kubectl apply -f pod.yaml` hoặc tương tự, bạn đang tạo một phiên bản của loại API Pod. Một mặt, bạn có loại API hoặc “loại”, đề cập đến định nghĩa và hình thức của đối tượng như được cung cấp trong CRD. Mặt khác, chúng tôi có tài nguyên là bản khởi tạo hoặc phiên bản thuộc loại đó. Pod là một loại hoặc loại API. Pod bạn tạo với tên “my-app” là tài nguyên Kubernetes.

Không giống như cơ sở dữ liệu quan hệ nơi mối quan hệ giữa các đối tượng được ghi lại và liên kết bằng khóa ngoại trong chính cơ sở dữ liệu, mỗi đối tượng trong API Kubernetes tồn tại độc lập.  Các mối quan hệ được thiết lập bằng cách sử dụng nhãn và bộ chọn, đồng thời công việc của bộ điều khiển là quản lý các mối quan hệ được xác định theo cách này. Bạn không thể truy vấn etcd để tìm các đối tượng liên quan theo cách bạn có thể làm với ngôn ngữ truy vấn có cấu trúc (SQL). Vì vậy, khi nói về tài nguyên, chúng ta đang nói về các phiên bản thực tế của Không gian tên, Nhóm, Triển khai, Bí mật, Bản đồ cấu hình, v.v. Khi nói về tài nguyên tùy chỉnh, chúng ta đang đề cập đến các tài nguyên do người dùng xác định đã được thêm và xác định bằng CRD. Khi tạo CRD, bạn xác định các loại API mới cho phép bạn tạo và quản lý tài nguyên tùy chỉnh giống như các tài nguyên Kubernetes cốt lõi khác. CRD sử dụng đặc tả lược đồ Open API v3 để xác định các trường. Điều này cho phép các tính năng như cài đặt các trường là tùy chọn hoặc bắt buộc cũng như đặt các giá trị mặc định. Điều này sẽ cung cấp hướng dẫn xác thực cho máy chủ API khi nhận được yêu cầu tạo hoặc cập nhật một trong các tài nguyên tùy chỉnh của bạn. Ngoài ra, bạn có thể nhóm các API của mình để cải thiện cách tổ chức hợp lý và quan trọng hơn là phiên bản các loại API của bạn.

Để minh họa CRD là gì và bảng kê khai cho tài nguyên tùy chỉnh thu được trông như thế nào, hãy xem ví dụ hư cấu về loại API WebApp tùy chỉnh.  Trong ví dụ này, tài nguyên WebApp bao gồm trạng thái mong muốn cho một ứng dụng web bao gồm sáu tài nguyên Kubernetes sau:

*Triển khai* Một ứng dụng không trạng thái cung cấp giao diện người dùng cho máy khách, xử lý các yêu cầu và lưu trữ dữ liệu trong cơ sở dữ liệu quan hệ

**The Operator Pattern** **|** **319**

*Bộ trạng thái* Cơ sở dữ liệu quan hệ cung cấp kho lưu trữ dữ liệu liên tục cho ứng dụng web

*Bản đồ cấu hình* Chứa tệp cấu hình cho ứng dụng không trạng thái, được gắn vào mỗi Nhóm triển khai

*Bí mật* Chứa thông tin đăng nhập để ứng dụng kết nối với cơ sở dữ liệu của nó

*Dịch vụ* Định tuyến lưu lượng truy cập đến các Pod phụ trợ của Triển khai

*Ingress*Chứa các quy tắc định tuyến để bộ điều khiển Ingress định tuyến chính xác các yêu cầu của máy khách vào cụm

Việc tạo tài nguyên WebApp sẽ nhắc Người vận hành WebApp tạo các tài nguyên con khác nhau này.  Những tài nguyên được tạo này sẽ tạo thành một phiên bản hoạt động hoàn chỉnh của ứng dụng web phục vụ khách hàng là người dùng cuối và khách hàng của doanh nghiệp.

Ví dụ 11-1 minh họa CRD có thể trông như thế nào khi xác định loại API WebApp mới.

*Ví dụ 11-1. Bảng kê khai CRD WebApp*

```
apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: webapps.workloads.apps.acme.com
spec:
  group: workloads.apps.acme.com
  names:
    kind: WebApp
    listKind: WebAppList
    plural: webapps
    singular: webapp
  scope: Namespaced
  versions:
  - name: v1alpha1
    schema:
      openAPIV3Schema:
        description: WebApp is the Schema for the webapps API
        properties:
          apiVersion:
            description: 'APIVersion defines the versioned schema of this
              representation of an object. Servers should convert recognized
```

```
              schemas to the latest internal value, and may reject unrecognized
              values.'
            type: string
          kind:
            description: 'Kind is a string value representing the REST resource this
              object represents. Servers may infer this from the endpoint the client
              submits requests to. Cannot be updated. In CamelCase.'
            type: string
          metadata:
            type: object
          spec:
            description: WebAppSpec defines the desired state of WebApp
            properties:
              deploymentTier:
                enum:
                - dev
                - stg
                - prod
                type: string
              webAppHostname:
                type: string
              webAppImage:
                type: string
              webAppReplicas:
                default: 2
                type: integer
            required:
            - deploymentTier
            - webAppHostname
            - webAppImage
            type: object
          status:
            description: WebAppStatus defines the observed state of WebApp
            properties:
              created:
                type: boolean
            type: object
        type: object
    served: true
    storage: true
```

Tên của *định nghĩa* tài nguyên tùy chỉnh, khác với tên của chính tài nguyên tùy chỉnh.

Tên của tài nguyên tùy chỉnh, khác với định nghĩa. Điều này bao gồm các biến thể của tên như phiên bản số nhiều.

Trường `deploymentTier` phải chứa một trong các giá trị được liệt kê trong `enum`. Việc xác thực này sẽ được máy chủ API thực hiện khi nhận được yêu cầu tạo hoặc cập nhật phiên bản của tài nguyên tùy chỉnh này.

**The Operator Pattern** **|** **321**

Trường `webAppReplicas` bao gồm một giá trị mặc định sẽ được áp dụng nếu trường này không được cung cấp.

Các trường bắt buộc được liệt kê ở đây. Lưu ý rằng `webAppReplicas` không được bao gồm và nó có giá trị mặc định.

Bây giờ, hãy xem xét bảng kê khai cho WebApp trông như thế nào. Trước khi gửi tệp kê khai được hiển thị trong Ví dụ 11-2 tới máy chủ API, trước tiên bạn phải tạo CRD được hiển thị trong Ví dụ 11-1 để Kubernetes có API cho nó.  Nếu không, nó sẽ không nhận ra những gì bạn đang cố gắng tạo ra.

*Ví dụ 11-2. Ví dụ về tệp kê khai cho tài nguyên WebApp*

```
apiVersion: workloads.apps.acme.com/v1alpha1
kind: WebApp
metadata:
  name: webapp-sample
spec:
  webAppReplicas: 2
  webAppImage: registry.acme.com/app/app:v1.4
  webAppHostname: app.acme.com
  deploymentTier: dev
```

Tệp kê khai này chỉ định giá trị mặc định cho trường tùy chọn, điều này không cần thiết nhưng vẫn có thể thực hiện được nếu muốn có tính rõ ràng.

Một trong những giá trị được phép cho trường này được sử dụng. Bất kỳ giá trị nào không được phép sẽ nhắc máy chủ API từ chối yêu cầu do có lỗi.

Khi tệp kê khai WebApp này được gửi tới API Kubernetes, Người vận hành WebApp sẽ được thông báo qua đồng hồ rằng một phiên bản mới của loại WebApp đã được tạo.  Nó sẽ đáp ứng trạng thái mong muốn được thể hiện trong tệp kê khai bằng cách gọi máy chủ API để tạo các tài nguyên con khác nhau cần thiết để tạo ra một phiên bản của ứng dụng web.

Mặc dù mô hình tài nguyên tùy chỉnh rất mạnh mẽ nhưng đừng lạm dụng nó. Không sử dụng tài nguyên tùy chỉnh làm kho lưu trữ dữ liệu chính cho ứng dụng của người dùng cuối.  Kubernetes là một hệ thống điều phối container. etcd sẽ lưu trữ trạng thái triển khai phần mềm của bạn chứ không phải dữ liệu liên tục nội bộ cho ứng dụng của bạn. Làm như vậy sẽ gây tải đáng kể lên mặt phẳng điều khiển của cụm của bạn. Hãy gắn bó với cơ sở dữ liệu quan hệ, kho lưu trữ đối tượng hoặc bất kỳ kho lưu trữ dữ liệu nào phù hợp với ứng dụng của bạn.  Rời khỏi mặt phẳng điều khiển để quản lý việc triển khai phần mềm.

## Operator Use Cases

Khi phát triển nền tảng dựa trên Kubernetes, các nhà khai thác đưa ra một mô hình hấp dẫn để thêm các tính năng vào nền tảng đó. Nếu bạn có thể biểu thị trạng thái của hệ thống mà bạn cần triển khai trong các trường của tài nguyên tùy chỉnh và nếu bạn có thể mang lại giá trị từ việc điều chỉnh các thay đổi bằng bộ điều khiển Kubernetes thì toán tử thường là một lựa chọn tuyệt vời. Ngoài các tính năng của nền tảng, các nhà khai thác có thể được sử dụng để tạo điều kiện thuận lợi cho việc quản lý triển khai phần mềm trên nền tảng của bạn.  Chúng có thể cung cấp sự tiện lợi của việc trừu tượng hóa tổng quát hoặc có thể được xây dựng tùy chỉnh cho nhu cầu của một ứng dụng phức tạp cụ thể.  Trong cả hai trường hợp, việc sử dụng phần mềm để quản lý việc triển khai phần mềm đều rất hữu ích.

Trong phần này, chúng ta sẽ thảo luận về ba loại toán tử chung mà bạn có thể cân nhắc sử dụng với nền tảng của mình:

- Tiện ích nền tảng
- Toán tử khối lượng công việc đa năng
- Toán tử dành riêng cho ứng dụng

### Tiện ích nền tảng

Các nhà khai thác có thể cực kỳ hữu ích trong việc phát triển nền tảng của bạn. Chúng cho phép bạn thêm các tính năng vào cụm của mình và xây dựng chức năng trên Kubernetes theo cách tận dụng và tích hợp liền mạch với mặt phẳng điều khiển. Có rất nhiều dự án nguồn mở sử dụng các nhà khai thác để cung cấp dịch vụ nền tảng trên Kubernetes.  Những dự án này đã có sẵn và không yêu cầu bạn phát triển chúng. Lý do chúng tôi nhắc đến chúng trong chương về xây dựng chúng là vì chúng giúp xây dựng một hình mẫu tinh thần tốt về cách chúng hoạt động.  Nếu bạn thấy mình phải phát triển các tiện ích nền tảng tùy chỉnh, việc xem xét các dự án thành công hiện có sẽ rất hữu ích:

- Nhà điều hành Prometheus cho phép bạn cung cấp các dịch vụ nền tảng thu thập, lưu trữ và cảnh báo số liệu trên nền tảng của bạn. Trong Chương 9, chúng ta đi sâu vào giá trị có thể thu được từ dự án này.
- cert-manager cung cấp chức năng quản lý chứng chỉ dưới dạng chức năng dịch vụ.  Nó loại bỏ công sức đáng kể và khả năng ngừng hoạt động bằng cách cung cấp dịch vụ tạo và gia hạn chứng chỉ x509.
- Rook là nhà điều hành lưu trữ tích hợp với các nhà cung cấp như Ceph để quản lý việc lưu trữ khối, đối tượng và hệ thống tệp dưới dạng dịch vụ.

**Operator Use Cases** **|** **323**

Những giải pháp nguồn mở này là ví dụ về những gì có sẵn trong cộng đồng. Ngoài ra còn có vô số nhà cung cấp có thể cung cấp và hỗ trợ các tiện ích nền tảng tương tự. Tuy nhiên, khi không có giải pháp hoặc giải pháp không phù hợp, doanh nghiệp đôi khi xây dựng các tiện ích nền tảng tùy chỉnh của riêng mình.

Một ví dụ phổ biến về tiện ích nền tảng tùy chỉnh mà chúng tôi thấy trong trường này là toán tử Không gian tên. Chúng tôi nhận thấy khá phổ biến các tổ chức có một bộ tài nguyên tiêu chuẩn được tạo với mỗi Không gian tên, chẳng hạn như Hạn ngạch tài nguyên, Phạm vi giới hạn và Vai trò. Và việc sử dụng bộ điều khiển để giải quyết công việc nhàm chán thường ngày trong việc tạo các tài nguyên này cho mỗi Không gian tên là một mô hình hữu ích. Trong phần sau, chúng tôi sẽ sử dụng ý tưởng toán tử Không gian tên này làm ví dụ để minh họa một số chi tiết triển khai khi xây dựng toán tử.

### Toán tử khối lượng công việc có mục đích chung

Năng lực cốt lõi và mối quan tâm của các nhà phát triển ứng dụng là tăng cường tính ổn định và tính năng cho phần mềm họ xây dựng.  Nó không viết YAML để triển khai cho Kubernetes. Học cách xác định chính xác các giới hạn và yêu cầu tài nguyên, học cách gắn khối Bản đồ cấu hình hoặc Bí mật làm biến môi trường, học cách sử dụng bộ chọn nhãn để liên kết Dịch vụ với Pod—không có điều nào trong số này bổ sung thêm tính năng hoặc độ ổn định cho phần mềm của họ.

Trong một tổ chức đã phát triển các mẫu chung cho khối lượng công việc được triển khai, mô hình trừu tượng hóa sự phức tạp theo cách có mục đích chung có nhiều hứa hẹn. Điều này đặc biệt phù hợp trong các tổ chức áp dụng kiến trúc microservice. Trong những môi trường này, có thể có một số lượng đáng kể các phần mềm riêng biệt được triển khai với các chức năng khác nhau nhưng có mô hình triển khai rất giống nhau.

Ví dụ: nếu công ty của bạn có số lượng lớn khối lượng công việc bao gồm tài nguyên Triển khai, Dịch vụ và Nhập, thì có thể có các mẫu có thể được mã hóa thành một toán tử có thể trừu tượng hóa phần lớn các bản kê khai tài nguyên cho các đối tượng này.  Trong mỗi trường hợp, Dịch vụ sẽ tham chiếu nhãn trên Nhóm triển khai. Trong mỗi trường hợp, Ingress tham chiếu đến tên Dịch vụ. Tất cả những điều này có thể được người vận hành xử lý dễ dàng—làm đúng những chi tiết này chính là định nghĩa của công việc cực nhọc.

**Toán tử dành riêng cho ứng dụng** Loại toán tử này đánh vào cốt lõi của toán tử Kubernetes: tài nguyên tùy chỉnh kết hợp với bộ điều khiển Kubernetes tùy chỉnh để quản lý một ứng dụng có trạng thái phức tạp. Chúng được xây dựng có mục đích để quản lý một ứng dụng cụ thể. Các ví dụ phổ biến của mô hình này là các nhà khai thác cơ sở dữ liệu khác nhau trong cộng đồng. Chúng tôi có các toán tử cho Cassandra, Elaticsearch, MySQL, MariaDB, PostgreSQL, MongoDB và nhiều toán tử khác.  Thông thường, họ xử lý việc triển khai ban đầu cũng như các mối quan tâm về quản lý ngày thứ 2 như cập nhật cấu hình, sao lưu và nâng cấp.

Các nhà điều hành các dự án được cộng đồng hoặc nhà cung cấp hỗ trợ phổ biến đã trở nên phổ biến trong vài năm qua. Lĩnh vực áp dụng phương pháp này vẫn còn ở giai đoạn sơ khai là trong các ứng dụng nội bộ doanh nghiệp. Trong trường hợp tổ chức của bạn phát triển nội bộ và duy trì một ứng dụng có trạng thái phức tạp, một nhà điều hành dành riêng cho ứng dụng có thể có ích. Ví dụ: nếu công ty của bạn duy trì một thứ gì đó như trang web thương mại điện tử, ứng dụng xử lý giao dịch hoặc hệ thống quản lý hàng tồn kho cung cấp chức năng kinh doanh quan trọng, bạn có thể muốn xem xét tùy chọn này. Có cơ hội to lớn để giảm bớt công sức của con người trong việc triển khai và quản lý Ngày thứ 2 của các loại khối lượng công việc này, đặc biệt là khi chúng được triển khai rộng rãi và được cập nhật thường xuyên.

Điều này không có nghĩa là các toán tử dành riêng cho ứng dụng này là lựa chọn đúng đắn trên toàn cầu để quản lý khối lượng công việc của bạn. Đối với các trường hợp sử dụng đơn giản hơn, chúng có thể trở nên quá mức cần thiết. Việc phát triển các nhà khai thác đã sẵn sàng cho sản xuất không hề dễ dàng, vì vậy hãy cân nhắc sự đánh đổi.  Bạn dành bao nhiêu thời gian cho công việc thường ngày, quản lý việc triển khai và các mối quan tâm của ngày thứ 2 đối với một ứng dụng? Liệu chi phí kỹ thuật để xây dựng một nhà điều hành có thể thấp hơn công việc vất vả thường ngày đó trong thời gian dài không?  Liệu các công cụ hiện có, đơn giản hơn như Helm hay Kustomize có thể cung cấp đủ khả năng tự động hóa để giảm bớt công việc vất vả không?

### Phát triển các nhà khai thác

Đảm nhận nhiệm vụ phát triển toán tử Kubernetes không phải là điều dễ dàng, đặc biệt nếu đang giải quyết một toán tử dành riêng cho ứng dụng, đầy đủ tính năng.  Khoản đầu tư kỹ thuật để đưa một trong những dự án có liên quan nhiều hơn này vào sản xuất có thể là đáng kể.  Cũng như các loại hình phát triển phần mềm khác, nếu bắt đầu trong lĩnh vực này, hãy bắt đầu với những dự án ít liên quan hơn trong khi bạn làm quen với các mô hình hữu ích và chiến lược thành công. Trong phần này, chúng ta sẽ thảo luận về một số công cụ và chiến lược thiết kế sẽ giúp các nhà khai thác đang phát triển nỗ lực hiệu quả và thành công hơn. Chúng tôi sẽ đề cập đến một số dự án cụ thể mà bạn có thể tận dụng để hỗ trợ phát triển các công cụ đó.  Sau đó, chúng tôi sẽ chia nhỏ quy trình thiết kế và triển khai loại phần mềm này một cách chi tiết. Chúng tôi sẽ bao gồm một số đoạn mã để minh họa các khái niệm và phương pháp hay nhất.

## Công cụ phát triển toán tử

Nếu bạn có trường hợp sử dụng hấp dẫn đối với toán tử Kubernetes tùy chỉnh, thì có một số dự án cộng đồng có thể rất hữu ích cho nỗ lực của bạn. Nếu bạn—hoặc có nhân viên—một lập trình viên Go có kinh nghiệm, quen thuộc với thư viện Kubernetes client-go và phát triển toán tử Kubernetes, bạn chắc chắn có thể viết toán tử của mình từ đầu. Tuy nhiên, có những thành phần chung cho mọi toán tử và việc sử dụng các công cụ để tạo mã nguồn và tiện ích soạn sẵn là những phương pháp mà ngay cả các nhà phát triển toán tử dày dạn kinh nghiệm cũng thường sử dụng. Họ chỉ tiết kiệm thời gian. Bộ công cụ phát triển phần mềm (SDK) và khung công tác có thể hữu ích khi chúng phù hợp với mô hình phần mềm bạn đang phát triển.  Tuy nhiên, họ có thể gây phiền toái nếu đưa ra những giả định không phù hợp với mục đích của bạn. Nếu dự án của bạn phù hợp với mô hình tiêu chuẩn sử dụng một hoặc nhiều tài nguyên tùy chỉnh để xác định cấu hình và bộ điều khiển tùy chỉnh để thực hiện hành vi liên quan đến các đối tượng này thì có khả năng các công cụ chúng ta thảo luận ở đây sẽ hữu ích.

**Kubebuilder** Kubebuilder có thể được mô tả như một SDK để xây dựng API Kubernetes. Đây là một mô tả thích hợp nhưng không chính xác như những gì bạn mong đợi. Việc sử dụng kubebuilder bắt đầu bằng công cụ dòng lệnh mà bạn sử dụng để tạo bản mẫu soạn sẵn. Nó đóng dấu mã nguồn, Dockerfile, Makefile, tệp kê khai Kubernetes mẫu—tất cả những thứ bạn cần viết cho mọi dự án như vậy.  Như vậy, nó tiết kiệm được rất nhiều thời gian khi bắt đầu một dự án.

Kubebuilder cũng tận dụng một bộ công cụ trong một dự án liên quan có tên là bộ điều khiển-thời gian chạy.  Việc nhập bắt buộc và triển khai chung được bao gồm trong mã nguồn do CLI tạo. Những điều này trợ giúp phần lớn công việc nặng nhọc thường ngày khi chạy bộ điều khiển và tương tác với API Kubernetes. Nó giúp thiết lập bộ đệm và máy khách dùng chung để cung cấp khả năng tương tác hiệu quả với máy chủ API. Bộ đệm cho phép bộ điều khiển của bạn liệt kê và nhận các đối tượng mà không cần yêu cầu mới tới máy chủ API cho mỗi truy vấn, giúp giảm tải trên máy chủ API và tăng tốc độ điều chỉnh. Thời gian chạy bộ điều khiển cũng cung cấp các cơ chế kích hoạt các yêu cầu điều chỉnh để phản hồi các sự kiện như thay đổi tài nguyên. Theo mặc định, những sự đối chiếu này sẽ được kích hoạt cho tài nguyên tùy chỉnh gốc.  Chúng có thể—và thường nên—được kích hoạt khi có thay đổi xảy ra với các tài nguyên con do bộ điều khiển tạo ra và các chức năng có sẵn để thực hiện điều đó. Nếu chạy bộ điều khiển của bạn ở chế độ có tính sẵn sàng cao (HA), thời gian chạy của bộ điều khiển sẽ tạo cơ hội cho phép lựa chọn người lãnh đạo để đảm bảo chỉ có một bộ điều khiển hoạt động tại bất kỳ thời điểm nào. Hơn nữa, thời gian chạy bộ điều khiển bao gồm một gói để triển khai webhook, gói này thường được sử dụng để kiểm soát đầu vào. Cuối cùng, thư viện bao gồm các phương tiện để ghi nhật ký có cấu trúc và hiển thị các số liệu Prometheus để có thể quan sát được. Kubebuilder là một lựa chọn tuyệt vời nếu bạn là lập trình viên Go có kinh nghiệm về Kubernetes.  Nó thậm chí còn là một lựa chọn tốt nếu bạn là một nhà phát triển phần mềm có kinh nghiệm nhưng chưa quen với ngôn ngữ lập trình Go. Nhưng nó chỉ dành riêng cho Go—nó không hỗ trợ các ngôn ngữ khác.

Nếu bạn định phát triển các công cụ cho Kubernetes, bạn nên cân nhắc việc học cờ vây nếu bạn chưa biết về nó. Bạn chắc chắn có thể sử dụng các ngôn ngữ khác. Rốt cuộc thì Kubernetes cũng cung cấp API REST.  Và có các thư viện máy khách được hỗ trợ chính thức cho Python, Java, C#, JavaScript và Haskell, chưa kể nhiều thư viện được cộng đồng hỗ trợ khác. Nếu bạn có lý do quan trọng để sử dụng những điều này, bạn chắc chắn có thể thành công.  Tuy nhiên, bản thân Kubernetes được viết bằng Go và hệ sinh thái cho ngôn ngữ đó trong thế giới Kubernetes rất phong phú và được hỗ trợ tốt. Một trong những tính năng giúp Kubebuilder tiết kiệm thời gian là thế hệ CRD. Viết bảng kê khai CRD bằng tay không phải là chuyện đùa. Thông số OpenAPI v3 được sử dụng để xác định các API tùy chỉnh này khá chi tiết và có liên quan. Kubebuilder CLI sẽ tạo các tệp để bạn xác định các trường cho loại API tùy chỉnh của mình. Bạn thêm các trường khác nhau vào định nghĩa cấu trúc và gắn thẻ chúng bằng các dấu hiệu đặc biệt cung cấp siêu dữ liệu như giá trị mặc định. Sau đó, bạn có thể sử dụng mục tiêu tạo để tạo tệp kê khai CRD. Nó rất tiện dụng.

Về chủ đề tạo mục tiêu, ngoài việc tạo CRD, bạn có thể tạo RBAC và lấy mẫu các bản kê khai tài nguyên tùy chỉnh, cài đặt các tài nguyên tùy chỉnh trong cụm phát triển của mình, xây dựng và xuất bản hình ảnh cho nhà điều hành và chạy bộ điều khiển cục bộ của bạn dựa trên một cụm trong quá trình phát triển. Có được sự thuận tiện cho tất cả những công việc tẻ nhạt, tốn thời gian này thực sự giúp tăng năng suất, đặc biệt là ở giai đoạn đầu của dự án.

Vì những lý do này, chúng tôi ưu tiên và khuyên dùng Kubebuilder cho các nhà điều hành tòa nhà. Nó đã được áp dụng và sử dụng thành công trong nhiều dự án.

### Metacontroller

Nếu sự thoải mái của bạn với một ngôn ngữ lập trình cụ thể ngoài Go buộc bạn phải gắn bó với nó, thì một tùy chọn hữu ích khác để hỗ trợ phát triển các toán tử là Metacontroller. Đây là một cách tiếp cận hoàn toàn khác để phát triển và triển khai các toán tử, nhưng đây là một cách đáng để xem xét nếu bạn muốn sử dụng nhiều ngôn ngữ và mong muốn triển khai một số toán tử nội bộ tùy chỉnh với nền tảng của mình. Các kỹ sư có kinh nghiệm lập trình Kubernetes đôi khi cũng sẽ sử dụng Metacontroller để tạo nguyên mẫu và sau đó sử dụng Kubebuilder cho dự án cuối cùng sau khi các chi tiết thiết kế và triển khai đã được thiết lập. Và điều này ám chỉ một trong những điểm mạnh của Metacontroller: sau khi bạn đã cài đặt tiện ích bổ sung Metacontroller trong cụm của mình, bạn sẽ nhanh chóng bắt đầu.

Về cơ bản, Metacontroller là gì: một tiện ích bổ sung cụm giúp loại bỏ sự tương tác với API Kubernetes. Công việc của bạn là viết webhook của bộ điều khiển chứa logic của bộ điều khiển. Bộ điều khiển meta gọi đây là *bộ điều khiển lambda*. Bộ điều khiển lambda của bạn đưa ra quyết định về những việc cần làm với các tài nguyên mà nó quan tâm.

Metacontroller theo dõi các tài nguyên được quản lý và cảnh báo cho bộ điều khiển của bạn bằng lệnh gọi HTTP khi có thay đổi cần đưa ra quyết định. Bản thân bộ điều khiển meta sử dụng các tài nguyên tùy chỉnh để xác định các đặc điểm của web-hook của bạn, ví dụ: URL của nó và các tài nguyên mà nó quản lý.  Do đó, khi Metacontroller đang chạy trong cụm của bạn, việc thêm bộ điều khiển bao gồm việc triển khai webhook của bộ điều khiển lambda và thêm tài nguyên tùy chỉnh Metacontroller;  ví dụ: tài nguyên bộ điều khiển tổng hợp. Và tất cả những gì bộ điều khiển mới của bạn cần làm là hiển thị một điểm cuối sẽ chấp nhận các yêu cầu từ Metacontroller, phân tích các tải trọng JSON chứa đối tượng tài nguyên Kubernetes được đề cập, sau đó trả về phản hồi cho Metacontroller kèm theo mọi thay đổi sẽ được gửi tới API Kubernetes. Hình 11-3 minh họa cách các thành phần này tương tác khi sử dụng Metacontroller.

![Hình](/img/p350-94.jpg)

*Hình 11-3. Metacontroller tóm tắt API Kubernetes cho bộ điều khiển lambda của bạn.*

Điều mà Metacontroller không trợ giúp là việc tạo bất kỳ CRD nào mà bạn có thể cần thêm vào cụm của mình.  Bạn đang ở một mình ở đó.  Nếu bạn đang viết một bộ điều khiển phản hồi những thay đổi trong tài nguyên Kubernetes cốt lõi thì đây sẽ không phải là vấn đề. Nhưng nếu bạn đang phát triển các tài nguyên tùy chỉnh thì đây là lĩnh vực mà Kubebuilder có lợi thế đáng kể.

### Khung vận hành

Khung vận hành là một tập hợp các công cụ nguồn mở có nguồn gốc từ Red Hat và hiện nằm dưới sự bảo trợ của CNCF như một dự án ươm tạo. Khung này tạo điều kiện cho sự phát triển của các nhà khai thác. Nó bao gồm SDK toán tử, cung cấp chức năng tương tự như Kubebuilder khi phát triển toán tử bằng Go. Giống như Kube-builder, nó cung cấp CLI để tạo bản mẫu cho các dự án. Cũng giống như Kubebuilder, nó sử dụng các công cụ thời gian chạy bộ điều khiển để giúp tích hợp với API Kubernetes. Ngoài các dự án Go, SDK nhà điều hành cho phép các nhà phát triển sử dụng Helm hoặc Ansible để quản lý hoạt động.  Khung này cũng bao gồm Trình quản lý vòng đời của nhà điều hành, nghe giống như vậy: một toán tử cho các nhà khai thác của bạn. Nó cung cấp các thông tin trừu tượng để cài đặt và nâng cấp các toán tử của bạn. Dự án cũng duy trì một trung tâm điều hành, cung cấp một cách để người dùng khám phá các toán tử cho phần mềm họ sử dụng. Chúng tôi chưa gặp nhóm nền tảng nào sử dụng những công cụ này tại hiện trường.  Là một dự án được Red Hat duy trì, nó có thể phổ biến hơn đối với những người dùng OpenShift, một sản phẩm dựa trên Red Hat Kubernetes.

### Thiết kế mô hình dữ liệu

Giống như bạn có thể bắt đầu thiết kế một ứng dụng web bằng cách xác định lược đồ cơ sở dữ liệu mà ứng dụng sẽ sử dụng để lưu giữ dữ liệu, nơi tuyệt vời để bắt đầu khi xây dựng toán tử là mô hình dữ liệu cho các tài nguyên tùy chỉnh mà toán tử của bạn sẽ sử dụng. Trên thực tế, bạn có thể sẽ có một số ý tưởng về những trường mà tài nguyên tùy chỉnh của bạn sẽ cần trong thông số kỹ thuật của nó trước khi bạn bắt đầu. Ngay khi bạn nhận ra một vấn đề cần giải quyết hoặc khoảng trống cần lấp đầy, các thuộc tính của đối tượng xác định trạng thái mong muốn sẽ bắt đầu hình thành. Trong ví dụ ở đầu chương này, toán tử Không gian tên, nó có thể bắt đầu như một toán tử sẽ tạo ra nhiều loại tài nguyên: LimitRange, ResourceQuota, Vai trò và NetworkPolicies để đi cùng với Không gian tên mới cho nhóm phát triển ứng dụng. Bạn có thể muốn ràng buộc một trưởng nhóm với Vai trò `namespace-admin` ngay lập tức và sau đó giao quyền quản lý Không gian tên cho người đó. Điều này đương nhiên sẽ khiến bạn thêm trường `adminUsername` vào thông số kỹ thuật của tài nguyên tùy chỉnh. Tệp kê khai tài nguyên tùy chỉnh có thể trông giống như Ví dụ 11-3.

*Ví dụ 11-3. Ví dụ về tệp kê khai cho tài nguyên AcmeNamespace*

```
apiVersion: tenancy.acme.com/v1alapha1
kind: AcmeNamespace
metadata:
  name: team-x
spec:
  namespaceName: app-y
  adminUsername: sam
```

Một tên tùy ý cho Không gian tên—trong trường hợp này nó sẽ lưu trữ một khối lượng công việc, “app-y”.

Tên người dùng này sẽ tương ứng với tên người dùng được nhà cung cấp danh tính của công ty sử dụng, thường là hệ thống Active Directory hoặc tương tự.

Việc gửi tệp kê khai trong Ví dụ 11-3 sẽ dẫn đến việc tên người dùng `sam` được thêm vào các chủ đề của Ràng buộc vai trò đối với Vai trò `namespace-admin` theo cách được hiển thị trong Ví dụ 11-4.

*Ví dụ 11-4. Ví dụ về Vai trò và Liên kết vai trò được tạo cho* `team-x` *AcmeNamespace*

```
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: namespace-admin
  namespace: app-y
rules:
- apiGroups:
  - "*"
  resources:
  - "*"
  verbs:
  - "*"
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: namespace-admin
  namespace: app-y
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: namespace-admin
subjects:
- kind: User
  name: sam
  namespace: app-y
```

`adminUsername` được cung cấp trong tệp kê khai AcmeNamespace sẽ được chèn vào đây để liên kết với Vai trò `namespace-admin`.

Khi nghĩ về hành vi bạn muốn, việc buộc Sam phải tuân theo Vai trò `namespace-admin`, dữ liệu cần thiết để thực hiện điều này trở nên khá rõ ràng: tên người dùng của Sam và tên của Không gian tên. Vì vậy, hãy bắt đầu với những phần dữ liệu rõ ràng mà bạn sẽ cần để cung cấp chức năng và xác định các trường trong thông số kỹ thuật cho CRD của mình từ đó. Nó trông như thế nào khi là một phần của dự án Kubebuilder sẽ tương tự như những gì được hiển thị trong Ví dụ 11-5.

*Ví dụ 11-5. Định nghĩa kiểu cho* `AcmeNamespaceSpec`

```
// api/v1alpha1/acmenamespace_types.go
```

```
...
```

```
// AcmeNamespaceSpec defines the desired state of AcmeNamespace
type AcmeNamespaceSpec struct {
```

```
    // The name of the namespace
    NamespaceName string `json:"namespaceName"`
```

```
    // The username for the namespace admin
    AdminUsername string `json:"adminUsername"`
...
```

Đây là mã nguồn mà Kubebuilder sẽ tạo bảng kê khai CRD của bạn và bảng kê khai AcmeNamespace mẫu để sử dụng cho mục đích thử nghiệm và trình diễn.

Bây giờ chúng ta đã có một mô hình dữ liệu mà chúng ta *nghĩ* sẽ cho phép quản lý trạng thái đầy đủ cho hành vi mà chúng ta muốn, đã đến lúc bắt đầu viết bộ điều khiển. Có thể chúng tôi sẽ thấy mô hình dữ liệu của mình không đầy đủ khi chúng tôi phát triển và nhận thấy rằng có những trường bổ sung cần thiết để mang lại kết quả mong muốn.  Nhưng đây là một nơi hữu ích để bắt đầu bây giờ.

## Triển khai logic

Logic được thực hiện trong bộ điều khiển của chúng tôi.  Công việc chính của bộ điều khiển là quản lý một hoặc nhiều tài nguyên tùy chỉnh.  Bộ điều khiển sẽ theo dõi các tài nguyên tùy chỉnh được quản lý.  Phần này rất dễ thực hiện khi sử dụng các công cụ như Kubebuilder và Metacontroller.  Việc này khá đơn giản ngay cả khi chỉ sử dụng thư viện client-go, kho lưu trữ GitHub có các ví dụ mã tuyệt vời để tham khảo. Với đồng hồ trên/các tài nguyên tùy chỉnh, bộ điều khiển của bạn sẽ được thông báo về bất kỳ thay đổi nào đối với tài nguyên thuộc loại này. Công việc của bộ điều khiển của bạn tại thời điểm này như sau:

- Thu thập một bức tranh chính xác về trạng thái hiện tại của hệ thống
- Kiểm tra trạng thái mong muốn của hệ thống
- Thực hiện các hành động cần thiết để điều hòa trạng thái hiện tại với trạng thái mong muốn

**Trạng thái hiện tại** Về cơ bản có ba nơi mà bộ điều khiển của bạn có thể thu thập thông tin trạng thái hiện có từ:

- `status` của tài nguyên tùy chỉnh của bạn
- Các tài nguyên liên quan khác trong cụm
- Các điều kiện liên quan bên ngoài cụm hoặc trong các hệ thống khác

Trường `status` cung cấp một nơi để bộ điều khiển trong Kubernetes ghi lại trạng thái hiện có được quan sát. Ví dụ: Kubernetes sử dụng trường `status.phase` trên một số tài nguyên, chẳng hạn như Pod và Không gian tên, để theo dõi xem tài nguyên đó là `Running` (đối với Pod) hay `Active` (đối với Không gian tên).

Hãy quay lại ví dụ về toán tử Namespace. Bộ điều khiển được thông báo về tài nguyên AcmeNamespace mới cùng với thông số kỹ thuật cho tài nguyên đó.  Bộ điều khiển không thể cho rằng đó là tài nguyên mới và chỉ tự động tạo tài nguyên Vai trò và Không gian tên con. Điều gì sẽ xảy ra nếu đó là tài nguyên có sẵn vừa được cập nhật với một số thay đổi?  Cố gắng tạo lại tài nguyên con sẽ gặp lỗi từ API Kubernetes. Tuy nhiên, theo ví dụ Kubernetes trước đó, nếu chúng ta đưa trường `phase` vào `status` của CRD, bộ điều khiển có thể kiểm tra trường đó để đánh giá trạng thái hiện có. Khi được tạo lần đầu tiên, bộ điều khiển sẽ thấy trường `status.phase` trống. Điều này sẽ cho bộ điều khiển biết đây là một quá trình tạo tài nguyên mới và nên tiếp tục tạo tất cả các tài nguyên con.  Sau khi tất cả các phần tử con được tạo với phản hồi thành công từ API, bộ điều khiển có thể điền vào trường `status.phase` với giá trị `Cre` `ated`. Sau đó, nếu tài nguyên AcmeNamespace được thay đổi sau đó, khi bộ điều khiển được thông báo, bộ điều khiển có thể thấy từ trường này rằng nó đã được tạo trước đó và chuyển sang các bước đối chiếu khác.

Việc sử dụng trường `status.phase` để xác định trạng thái hiện tại như được mô tả cho đến nay có một lỗ hổng nghiêm trọng. Nó cho rằng bản thân bộ điều khiển sẽ không bao giờ bị lỗi. Điều gì sẽ xảy ra nếu gặp phải sự cố trong khi tạo tài nguyên con? Ví dụ: giả sử bộ điều khiển nhận được thông báo về AcmeNamespace mới, tạo Không gian tên con nhưng sau đó ngừng hoạt động trước khi có thể tạo các tài nguyên Vai trò liên quan.  Khi bộ điều khiển hoạt động trở lại, nó sẽ tìm thấy tài nguyên AcmeNamespace  *không có* `Created` trong trường `status.phase`, cố gắng tạo Namespace con và không có cách nào thỏa đáng để điều chỉnh tình hình. Để ngăn chặn điều này, bộ điều khiển có thể thêm giá trị `CreationIn` `Progress` vào `status.phase` là bước đầu tiên khi tìm thấy Acme- Namespace mới đã được tạo. Bằng cách này, nếu xảy ra lỗi trong quá trình tạo, khi bộ điều khiển hoạt động trở lại và nhìn thấy giai đoạn `CreationInProgress`, nó sẽ biết rằng không thể xác định chính xác trạng thái hiện tại chỉ từ `status`.  Đây là nơi nó sẽ cần xem xét các tài nguyên liên quan khác trong cụm để xác định trạng thái hiện có.

Khi không thể xác định chắc chắn trạng thái hiện tại từ AcmeNamespace `status`, nó có thể truy vấn máy chủ API—hoặc tốt nhất là bộ nhớ đệm cục bộ của các đối tượng trong máy chủ API—về các điều kiện mà nó quan tâm. Nếu nó tìm thấy giai đoạn của AcmeNamespace được đặt thành `Creation` `InProgress` thì nó có thể bắt đầu truy vấn máy chủ API để biết sự tồn tại của các tài nguyên con mà nó mong đợi ở đó.  Trong ví dụ về lỗi mà chúng tôi đang sử dụng, nó sẽ truy vấn một Không gian tên con, tìm thấy nó tồn tại và tiếp tục. Nó sẽ truy vấn tài nguyên Vai trò, tìm thấy nó *không* tồn tại và tiếp tục tạo các tài nguyên đó. Bằng cách này, bộ điều khiển của chúng tôi có thể chấp nhận được lỗi.  Và chúng ta phải luôn giả định rằng lỗi sẽ xảy ra và phát triển logic bộ điều khiển cho phù hợp.

Hơn nữa, đôi khi bộ điều khiển của chúng tôi sẽ quan tâm đến trạng thái hiện có bên ngoài cụm.  Bộ điều khiển cơ sở hạ tầng đám mây là một ví dụ điển hình về điều này.  Trạng thái của hệ thống cơ sở hạ tầng phải được truy vấn từ API của nhà cung cấp đám mây bên ngoài cụm.

Trạng thái hiện tại này có thể là gì sẽ phụ thuộc nhiều vào mục đích của người vận hành được đề cập và thường sẽ rõ ràng.

### Desired state

The desired state for a system is expressed in the `spec` for the relevant resources. In our  Namespace  operator,  the  desired  state  provided  by  the  `namespaceName` informs the controller what the `metadata.name` field should be for the resulting Namespace. The  `adminUsername`  field  determines  what  the  `namespace-admin` RoleBinding’s  `sub` `jects[0].name` should be. These are examples of direct mappings of desired state to fields in child resources. Often, the implementation is less direct. Chúng ta đã thấy một ví dụ về việc sử dụng trường `deploymentTier` trong ví dụ `AcmeStore` ở đầu chương này.  Nó cho phép người dùng chỉ định một biến duy nhất thông báo logic của bộ điều khiển về những giá trị mặc định sẽ sử dụng. Chúng ta có thể áp dụng ý tưởng tương tự cho toán tử Namespace.  Tệp kê khai AcmeNamespace mới được sửa đổi của chúng tôi có thể trông giống như Ví dụ 11-6.

*Ví dụ 11-6. Tệp kê khai AcmeNamespace có thêm các trường mới*

```
apiVersion: tenancy.acme.com/v1alapha1
kind: AcmeNamespace
metadata:
  name: team-x
spec:
  namespaceName: app-y
  adminUsername: sam
  deploymentTier: dev
```

Bổ sung mới cho mô hình dữ liệu cho loại API AcmeNamespace.

Điều này sẽ nhắc bộ điều khiển tạo ResourceQuota có thể trông giống như Ví dụ 11-7.

*Ví dụ 11-7. ResourceQuota được tạo cho* `team-x` *AcmeNamespace*

```
apiVersion: v1
kind: ResourceQuota
metadata:
  name: dev
spec:
  hard:
    cpu: "5"
    memory: 10Gi
    pods: "10"
```

Trong khi đó ResourceQuota mặc định cho `deploymentTier: prod` có thể trông giống như Ví dụ 11-8.

*Ví dụ 11-8. Một ResourceQuota thay thế được tạo khi* `deploymentTier:` `prod` *được* *cấp trong AcmeNamespace*

```
apiVersion: v1
kind: ResourceQuota
metadata:
  name: prod
spec:
  hard:
    cpu: "500"
    memory: 200Gi
    pods: "100"
```

**Hòa giải** Trong Kubernetes, điều chỉnh là quá trình thay đổi trạng thái hiện tại để phù hợp với trạng thái mong muốn.  Điều này có thể đơn giản như kubelet yêu cầu các container dừng thời gian chạy được liên kết với một Pod đã bị xóa. Hoặc nó có thể phức tạp hơn, chẳng hạn như một toán tử tạo một mảng tài nguyên mới để đáp ứng với một tài nguyên tùy chỉnh đại diện cho một ứng dụng có trạng thái.  Đây là những ví dụ về sự điều chỉnh được kích hoạt bằng cách tạo hoặc xóa các tài nguyên thể hiện trạng thái mong muốn. Nhưng rất thường xuyên sự hòa giải liên quan đến phản ứng trước một sự đột biến. Một ví dụ về đột biến đơn giản là nếu bạn cập nhật số lượng bản sao trên tài nguyên Triển khai từ 5 lên 10. Trạng thái hiện tại là 5 Pod cho một khối lượng công việc. Trạng thái mong muốn là 10 Pod.  Việc đối chiếu được thực hiện bởi Bộ điều khiển triển khai trong trường hợp này liên quan đến việc cập nhật các bản sao trên ReplicaSet có liên quan.  Sau đó, bộ điều khiển ReplicaSet sẽ điều hòa trạng thái bằng cách tạo 5 tài nguyên Pod mới, lần lượt được lên lịch bởi bộ lập lịch, nhắc các kubelet thích hợp yêu cầu các vùng chứa mới từ thời gian chạy của vùng chứa.

Một ví dụ về đột biến khác có liên quan nhiều hơn một chút là nếu bạn thay đổi hình ảnh trong thông số Triển khai. Điều này thường là để cập nhật phiên bản của một ứng dụng đang chạy. Theo mặc định, bộ điều khiển Triển khai sẽ thực hiện cập nhật luân phiên khi nó điều chỉnh trạng thái. Nó sẽ tạo một Bộ bản sao *mới* cho phiên bản mới của ứng dụng, tăng số bản sao trên Bộ bản sao mới và giảm số bản sao trên Bộ bản sao cũ để các Pod được thay thế lần lượt.  Khi tất cả các phiên bản hình ảnh mới đang chạy với số lượng bản sao mong muốn, quá trình đối chiếu đã hoàn tất.

Sự hòa giải trông như thế nào đối với bộ điều khiển tùy chỉnh quản lý tài nguyên tùy chỉnh sẽ khác nhau rất nhiều tùy theo nội dung mà tài nguyên tùy chỉnh thể hiện. Nhưng có một điều không đổi là nếu việc đối chiếu không thành công do một điều kiện nằm ngoài phạm vi của bộ điều khiển thì bộ điều khiển sẽ thử lại vô thời hạn. Nói chung là

Nói cách khác, vòng lặp điều chỉnh sẽ triển khai độ trễ ngày càng tăng giữa các lần lặp.  Ví dụ: nếu hợp lý khi mong đợi các hệ thống khác trong cụm đang tích cực điều hòa trạng thái đang ngăn bộ điều khiển hoàn thành các hoạt động của nó, thì bạn có thể thử lại sau 1 giây.  Tuy nhiên, để ngăn chặn việc tiêu thụ tài nguyên vô cớ, nên tăng độ trễ giữa mỗi lần lặp theo cấp số nhân cho đến khi đạt đến giới hạn hợp lý nào đó, chẳng hạn như 5 phút.  Vào thời điểm đó, bộ điều khiển sẽ thử lại việc đối chiếu 5 phút một lần.  Điều này cho phép giải quyết các hệ thống không cần giám sát đồng thời hạn chế mức tiêu thụ tài nguyên và lưu lượng mạng trong các trường hợp không giải quyết nhanh chóng.

### Chi tiết triển khai

Theo nghĩa rộng, để triển khai chức năng điều khiển ban đầu cho toán tử Namespace, chúng tôi muốn có thể:

- Viết hoặc tạo một bảng kê khai AcmeNamespace ngắn gọn như ví dụ trước
- Gửi tệp kê khai tới API Kubernetes
- Yêu cầu bộ điều khiển phản hồi bằng cách tạo Không gian tên, ResourceQuota, LimitRange, Vai trò và RoleBinding.

Trong dự án kubebuilder, logic để tạo các tài nguyên này sẽ nằm trong phương thức `Reconcile`.  Việc triển khai ban đầu của việc tạo Không gian tên bằng bộ điều khiển có thể giống như Ví dụ 11-9.

*Ví dụ 11-9. Phương thức* `Reconcile` *cho bộ điều khiển AcmeNamespace*

```
// controllers/acmenamespace_controller.go
```

```
package controllers
```

```
import (
       "context"
```

```
"github.com/go-logr/logr"
corev1 "k8s.io/api/core/v1"
metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
"k8s.io/apimachinery/pkg/runtime"
ctrl "sigs.k8s.io/controller-runtime"
"sigs.k8s.io/controller-runtime/pkg/client"
```

```
       tenancyv1alpha1 "github.com/lander2k2/namespace-operator/api/v1alpha1"
)
```

```
...
```

```
func (r *AcmeNamespaceReconciler) Reconcile(req ctrl.Request) (ctrl.Result, error) {
       ctx := context.Background()
```

```
log := r.Log.WithValues("acmenamespace", req.NamespacedName)
```

```
var acmeNs tenancyv1alpha1.AcmeNamespace
r.Get(ctx, req.NamespacedName, &acmeNs)
```

```
nsName := acmeNs.Spec.NamespaceName
adminUsername := acmeNs.Spec.AdminUsername
```

```
ns := &corev1.Namespace{
       ObjectMeta: metav1.ObjectMeta{
             Name: nsName,
             Labels: map[string]string{
                    "admin": adminUsername,
             },
       },
}
```

```
if err := r.Create(ctx, ns); err != nil {
       log.Error(err, "unable to create namespace")
       return ctrl.Result{}, err
}
```

```
       return ctrl.Result{}, nil
}
...
```

Biến sẽ đại diện cho đối tượng AcmeNamespace đã được tạo, cập nhật hoặc xóa.

Tìm nạp nội dung của đối tượng AcmeNamespace từ yêu cầu.  Lỗi bắt được bỏ qua cho ngắn gọn.

Tạo đối tượng Namespace mới.

Tạo tài nguyên Không gian tên mới trong API Kubernetes.

Đoạn mã đơn giản hóa này minh họa bộ điều khiển tạo Không gian tên mới. Việc thêm Vai trò và Ràng buộc vai trò cho quản trị viên Không gian tên vào bộ điều khiển sẽ trông tương tự, như trong Ví dụ 11-10.

*Ví dụ 11-10. Việc tạo Vai trò và Ràng buộc vai trò bởi bộ điều khiển* *AcmeNamespace*

```
// controllers/acmenamespace_controller.go
...
       role := &rbacv1.Role{
             ObjectMeta: metav1.ObjectMeta{
                    Name:      "namespace-admin",
                    Namespace: nsName,
```

```
       },
       Rules: []rbacv1.PolicyRule{
             {
                    APIGroups: []string{"*"},
                    Resources: []string{"*"},
                    Verbs:     []string{"*"},
             },
       },
}
```

```
if err := r.Create(ctx, role); err != nil {
       log.Error(err, "unable to create namespace-admin role")
       return ctrl.Result{}, err
}
```

```
binding := &rbacv1.RoleBinding{
       ObjectMeta: metav1.ObjectMeta{
             Name:      "namespace-admin",
             Namespace: nsName,
       },
       RoleRef: rbacv1.RoleRef{
             APIGroup: "rbac.authorization.k8s.io",
             Kind:     "Role",
             Name:     "namespace-admin",
       },
       Subjects: []rbacv1.Subject{
             {
                    Kind:      "User",
                    Name:      adminUsername,
                    Namespace: nsName,
             },
       },
}
```

```
if err := r.Create(ctx, binding); err != nil {
       log.Error(err, "unable to create namespace-admin role binding")
       return ctrl.Result{}, err
}
```

```
       return ctrl.Result{}, nil
}
...
```

Tại thời điểm này, chúng tôi có thể gửi tệp kê khai AcmeNamespace tới API và nhà điều hành Namespace của chúng tôi sẽ tạo Namespace, Vai trò cho quản trị viên Namespace và RoleBinding cho tên người dùng mà chúng tôi đã cung cấp. Như chúng ta đã thảo luận trước đó, điều này sẽ hoạt động tốt khi chúng ta tạo AcmeNamespace mới nhưng sẽ bị hỏng khi cố gắng điều chỉnh nó vào bất kỳ thời điểm nào khác trong tương lai. Điều này sẽ xảy ra nếu AcmeNamespace bị thay đổi theo bất kỳ cách nào. Nó cũng sẽ xảy ra nếu bộ điều khiển khởi động lại vì bất kỳ lý do gì. Khi bộ điều khiển khởi động lại, nó phải liệt kê lại và đối chiếu tất cả các tài nguyên hiện có trong trường hợp một cái gì đó đã thay đổi.  Vì vậy, tại thời điểm này, chỉ cần khởi động lại bộ điều khiển của chúng tôi sẽ làm hỏng nó. Hãy khắc phục điều đó bằng cách thêm cách sử dụng đơn giản trường trạng thái. Đầu tiên, Ví dụ 11-11 cho thấy việc thêm trường vào `AcmeNamespaceStatus`.

*Ví dụ 11-11. Thêm trường vào trạng thái của AcmeNamespace*

```
// api/v1alpha1/acmenamespace_types.go
```

```
// AcmeNamespaceStatus defines the observed state of AcmeNamespace
type AcmeNamespaceStatus struct {
```

```
       // Tracks the phase of the AcmeNamespace
       // +optional
       // +kubebuilder:validation:Enum=CreationInProgress;Created
       Phase string `json:"phase"`
}
```

```
// +kubebuilder:object:root=true
// +kubebuilder:subresource:status
...
```

Bây giờ chúng ta có thể tận dụng trường này trong bộ điều khiển của mình như trong Ví dụ 11-12.

*Ví dụ 11-12. Sử dụng trường trạng thái mới trong bộ điều khiển AcmeNamespace*

```
// controllers/acmenamespace_controller.go
...
```

```
const (
       statusCreated    = "Created"
       statusInProgress = "CreationInProgress"
)
```

```
...
```

```
func (r *AcmeNamespaceReconciler) Reconcile(req ctrl.Request) (ctrl.Result, error) {
       ...
```

```
switch acmeNs.Status.Phase {
case statusCreated:
       // do nothing
       log.Info("AcmeNamespace child resources have been created")
case statusInProgress:
       // TODO: query and create as needed
       log.Info("AcmeNamespace child resource creation in progress")
default:
       log.Info("AcmeNamespace child resources not created")
```

```
// set status to statusInProgress
acmeNs.Status.Phase = statusInProgress
```

```
if err := r.Status().Update(ctx, &acmeNs); err != nil {
       log.Error(err, "unable to update AcmeNamespace status")
       return ctrl.Result{}, err
}
```

```
// create namespace, role and role binding
...
```

```
       // set status to statusCreated
       acmeNs.Status.Phase = statusCreated
       if err := r.Status().Update(ctx, &acmeNs); err != nil {
             log.Error(err, "unable to update AcmeNamespace status")
             return ctrl.Result{}, err
       }
}
```

```
       return ctrl.Result{}, nil
}
```

```
...
```

Bây giờ chúng ta có bộ điều khiển có thể khởi động lại an toàn. Hiện tại, nó cũng đã bắt đầu một hệ thống để kiểm tra trạng thái hiện có bằng cách sử dụng trạng thái của tài nguyên tùy chỉnh và thực hiện các bước điều chỉnh dựa trên trạng thái hiện có đó.

Một điều khác chúng ta thường nên làm là đặt quyền sở hữu cho các tài nguyên con. Nếu chúng tôi đặt tài nguyên AcmeNamespace làm chủ sở hữu của Không gian tên, Vai trò và Ràng buộc vai trò, điều đó cho phép chúng tôi xóa tất cả các phần tử con bằng cách xóa chủ sở hữu tài nguyên Acme- Namespace. Quyền sở hữu này sẽ được quản lý bởi máy chủ API. Ngay cả khi bộ điều khiển không chạy, nếu tài nguyên AcmeNamespace của chủ sở hữu bị xóa thì các phần tử con cũng sẽ bị xóa.

Điều này đặt ra câu hỏi về phạm vi cho loại API AcmeNamespace của chúng tôi.  Khi sử dụng Kubebuilder, nó sẽ mặc định ở phạm vi Không gian tên.  Tuy nhiên, loại API có phạm vi không gian tên không thể là chủ sở hữu của tài nguyên có phạm vi cụm, chẳng hạn như Không gian tên. Với Kubebuilder, chúng ta có thể sử dụng các điểm đánh dấu thuận tiện để tạo tệp kê khai CRD với phạm vi phù hợp cho việc sử dụng này, như trong Ví dụ 11-13.

*Ví dụ 11-13. Định nghĩa API được cập nhật trong dự án Kubebuilder*

```
// api/v1alpha1/acmenamespace_types.go
package v1alpha1
```

```
import (
       metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
)
```

```
// EDIT THIS FILE!  THIS IS SCAFFOLDING FOR YOU TO OWN!
```

```
// NOTE: json tags are required.  Any new fields you add must have json tags
// for the fields to be serialized.
```

```
// AcmeNamespaceSpec defines the desired state of AcmeNamespace
type AcmeNamespaceSpec struct {
```

```
// The name of the namespace
NamespaceName string `json:"namespaceName"`
```

```
       // The username for the namespace admin
       AdminUsername string `json:"adminUsername"`
}
```

```
// AcmeNamespaceStatus defines the observed state of AcmeNamespace
type AcmeNamespaceStatus struct {
```

```
       // Tracks the phase of the AcmeNamespace
       // +optional
       // +kubebuilder:validation:Enum=CreationInProgress;Created
       Phase string `json:"phase"`
}
```

```
// +kubebuilder:resource:scope=Cluster
// +kubebuilder:object:root=true
// +kubebuilder:subresource:status
```

```
// AcmeNamespace is the Schema for the acmenamespaces API
type AcmeNamespace struct {
       metav1.TypeMeta   `json:",inline"`
       metav1.ObjectMeta `json:"metadata,omitempty"`
```

```
       Spec   AcmeNamespaceSpec   `json:"spec,omitempty"`
       Status AcmeNamespaceStatus `json:"status,omitempty"`
}
```

```
// +kubebuilder:object:root=true
```

```
// AcmeNamespaceList contains a list of AcmeNamespace
type AcmeNamespaceList struct {
       metav1.TypeMeta `json:",inline"`
       metav1.ListMeta `json:"metadata,omitempty"`
       Items           []AcmeNamespace `json:"items"`
}
```

```
func init() {
       SchemeBuilder.Register(&AcmeNamespace{}, &AcmeNamespaceList{})
```

Điểm đánh dấu này sẽ đặt phạm vi chính xác trên CRD khi tệp kê khai được tạo bằng `make manifests`.

Điều này sẽ tạo ra CRD giống như Ví dụ 11-14.

*Ví dụ 11-14. CRD trong phạm vi cụm cho loại API AcmeNamespace*

```
---
apiVersion: apiextensions.k8s.io/v1beta1
kind: CustomResourceDefinition
metadata:
  annotations:
    controller-gen.kubebuilder.io/version: (devel)
  creationTimestamp: null
  name: acmenamespaces.tenancy.acme.com
spec:
  group: tenancy.acme.com
  names:
    kind: AcmeNamespace
    listKind: AcmeNamespaceList
    plural: acmenamespaces
    singular: acmenamespace
  scope: Cluster
  subresources:
    status: {}
  validation:
    openAPIV3Schema:
      description: AcmeNamespace is the Schema for the acmenamespaces API
      properties:
        apiVersion:
          description: 'APIVersion defines the versioned schema of this
            representation of an object. Servers should convert recognized
            schemas to the latest internal value, and may reject unrecognized
            values.'
          type: string
        kind:
          description: 'Kind is a string value representing the REST resource this
            object represents. Servers may infer this from the endpoint the client
            submits requests to. Cannot be updated. In CamelCase.'
          type: string
        metadata:
          type: object
        spec:
          description: AcmeNamespaceSpec defines the desired state of AcmeNamespace
          properties:
            adminUsername:
              description: The username for the namespace admin
              type: string
            namespaceName:
              description: The name of the namespace
              type: string
          required:
          - adminUsername
          - namespaceName
          type: object
        status:
          description: 'AcmeNamespaceStatus defines the observed state of
```

```
                    AcmeNamespace'
          properties:
            phase:
              description: Tracks the phase of the AcmeNamespace
              enum:
              - CreationInProgress
              - Created
              type: string
          type: object
      type: object
  version: v1alpha1
  versions:
  - name: v1alpha1
    served: true
    storage: true
status:
  acceptedNames:
    kind: ""
    plural: ""
  conditions: []
  storedVersions: []
```

Phạm vi tài nguyên được thiết lập đúng cách.

Bây giờ chúng ta có thể đặt AcmeNamespace làm chủ sở hữu cho tất cả các tài nguyên con.  Điều này sẽ đưa trường `ownerReferences` vào `metadata` cho mỗi tài nguyên con. Tại thời điểm này, phương thức `Reconcile` của chúng ta trông giống như Ví dụ 11-15.

*Ví dụ 11-15. Thiết lập quyền sở hữu tài nguyên con của AcmeNamespace*

```
func (r *AcmeNamespaceReconciler) Reconcile(req ctrl.Request) (ctrl.Result, error) {
       ctx := context.Background()
       log := r.Log.WithValues("acmenamespace", req.NamespacedName)
```

```
var acmeNs tenancyv1alpha1.AcmeNamespace
if err := r.Get(ctx, req.NamespacedName, &acmeNs); err != nil {
       if apierrs.IsNotFound(err) {
             log.Info("resource deleted")
             return ctrl.Result{}, nil
       } else {
             return ctrl.Result{}, err
       }
}
```

```
nsName := acmeNs.Spec.NamespaceName
adminUsername := acmeNs.Spec.AdminUsername
```

```
switch acmeNs.Status.Phase {
case statusCreated:
       // do nothing
       log.Info("AcmeNamespace child resources have been created")
```

```
case statusInProgress:
       // TODO: query and create as needed
       log.Info("AcmeNamespace child resource creation in progress")
default:
       log.Info("AcmeNamespace child resources not created")
```

```
// set status to statusInProgress
acmeNs.Status.Phase = statusInProgress
if err := r.Status().Update(ctx, &acmeNs); err != nil {
       log.Error(err, "unable to update AcmeNamespace status")
       return ctrl.Result{}, err
}
```

```
ns := &corev1.Namespace{
       ObjectMeta: metav1.ObjectMeta{
             Name: nsName,
             Labels: map[string]string{
                    "admin": adminUsername,
             },
       },
}
```

```
             // set owner reference for the namespace
             err := ctrl.SetControllerReference(&acmeNs, ns, r.Scheme)
        if err != nil {
                    log.Error(err, "unable to set owner reference on namespace")
                    return ctrl.Result{}, err
             }
```

```
if err := r.Create(ctx, ns); err != nil {
       log.Error(err, "unable to create namespace")
       return ctrl.Result{}, err
}
```

```
role := &rbacv1.Role{
       ObjectMeta: metav1.ObjectMeta{
             Name:      "namespace-admin",
             Namespace: nsName,
       },
       Rules: []rbacv1.PolicyRule{
             {
                    APIGroups: []string{"*"},
                    Resources: []string{"*"},
                    Verbs:     []string{"*"},
             },
       },
}
```

```
             // set owner reference for the role
             err = ctrl.SetControllerReference(&acmeNs, role, r.Scheme)
        if err != nil {
                    log.Error(err, "unable to set owner reference on role")
```

```
       return ctrl.Result{}, err
}
```

```
if err := r.Create(ctx, role); err != nil {
       log.Error(err, "unable to create namespace-admin role")
       return ctrl.Result{}, err
}
```

```
binding := &rbacv1.RoleBinding{
       ObjectMeta: metav1.ObjectMeta{
             Name:      "namespace-admin",
             Namespace: nsName,
       },
       RoleRef: rbacv1.RoleRef{
             APIGroup: "rbac.authorization.k8s.io",
             Kind:     "Role",
             Name:     "namespace-admin",
       },
       Subjects: []rbacv1.Subject{
             {
                    Kind:      "User",
                    Name:      adminUsername,
                    Namespace: nsName,
             },
       },
}
```

```
             // set owner reference for the role binding
             err = ctrl.SetControllerReference(&acmeNs, binding, r.Scheme);
        if err != nil {
                    log.Error(err, "unable to set reference on role binding")
                    return ctrl.Result{}, err
             }
```

```
if err := r.Create(ctx, binding); err != nil {
       log.Error(err, "unable to create role binding")
       return ctrl.Result{}, err
}
```

```
       // set status to statusCreated
       acmeNs.Status.Phase = statusCreated
       if err := r.Status().Update(ctx, &acmeNs); err != nil {
             log.Error(err, "unable to update AcmeNamespace status")
             return ctrl.Result{}, err
       }
}
```

```
       return ctrl.Result{}, nil
}
...
```

Kiểm tra xem có tìm thấy tài nguyên hay không để chúng tôi không cố gắng đối chiếu khi AcmeNamespace bị xóa.

Đặt tham chiếu chủ sở hữu trên Không gian tên.

Đặt tham chiếu chủ sở hữu trên Vai trò.

Đặt tham chiếu chủ sở hữu trên RoleBinding.

Lưu ý rằng chúng tôi phải thêm tính năng kiểm tra lỗi để xem tài nguyên AcmeNamespace có được tìm thấy hay không.  Điều này là do khi nó bị xóa, việc điều chỉnh thông thường sẽ không thành công do không còn trạng thái mong muốn để điều chỉnh. Và trong trường hợp này, chúng tôi đặt tham chiếu chủ sở hữu trên các tài nguyên con để máy chủ API đảm nhiệm việc điều hòa trạng thái cho các sự kiện xóa.

Điều này minh họa quan điểm rằng sự hòa giải không được đưa ra các giả định về tình trạng hiện tại. Sự hòa giải được kích hoạt khi:

- Bộ điều khiển khởi động hoặc khởi động lại
- Một tài nguyên được tạo ra
- Một thay đổi được thực hiện đối với tài nguyên, bao gồm cả những thay đổi do chính bộ điều khiển thực hiện
- Một tài nguyên bị xóa
- Việc đồng bộ lại định kỳ với API được thực hiện để đảm bảo chế độ xem chính xác của hệ thống Để đạt được mục đích này, hãy đảm bảo rằng sự hòa giải của bạn không đưa ra giả định về sự kiện đã gây ra sự hòa giải.  Sử dụng trường `status`, xác định các điều kiện liên quan trong các tài nguyên khác nếu cần và điều chỉnh cho phù hợp.

### Webhook tuyển sinh

Nếu bạn nhận thấy tài nguyên tùy chỉnh của mình yêu cầu mặc định hoặc xác thực mà không thể triển khai bằng cách sử dụng thông số OpenAPI v3 trong CRD để tạo loại API mới, thì bạn có thể chuyển sang xác thực và thay đổi webhook tuyển sinh. Kubebuilder CLI có lệnh `create webhook` phục vụ riêng cho các trường hợp sử dụng này bằng cách tạo bản mẫu soạn sẵn để giúp bạn thực hiện nhanh hơn.

Một ví dụ về việc webhook xác thực có thể hữu ích với ví dụ về toán tử Namespace của chúng tôi và tài nguyên AcmeNamespace của nó là trong việc xác thực trường `adminUsername`. Để thuận tiện, webhook của bạn có thể gọi tới nhà cung cấp danh tính công ty của bạn để đảm bảo tên người dùng được cung cấp là hợp lệ, ngăn ngừa những sai sót cần có sự can thiệp của con người để sửa.

Một ví dụ mặc định có thể là đặt mặc định `deploymentTier` thành tùy chọn `dev` phổ biến nhất, ít tốn kém nhất. Điều này đặc biệt hữu ích để duy trì khả năng tương thích ngược với các định nghĩa tài nguyên hiện có khi bạn thực hiện thay đổi để thêm các trường mới vào mô hình dữ liệu tài nguyên tùy chỉnh.

Webhook tuyển dụng thường không được đưa vào nguyên mẫu hoặc bản phát hành tiền alpha của nhà điều hành, nhưng thường phát huy tác dụng khi tinh chỉnh trải nghiệm người dùng để phát hành dự án ổn định. Chương 8 trình bày sâu về chủ đề kiểm soát đầu vào. **Finalizers** Chúng tôi đã xem xét các ví dụ về tài nguyên tùy chỉnh được đặt làm chủ sở hữu của tài nguyên con để đảm bảo chúng sẽ bị xóa khi tài nguyên tùy chỉnh gốc bị xóa. Tuy nhiên, cơ chế này không phải lúc nào cũng đủ. Nếu tài nguyên tùy chỉnh có mối quan hệ với các tài nguyên khác trong cụm mà quyền sở hữu *không* phù hợp hoặc nếu các điều kiện bên ngoài cụm cần được cập nhật khi tài nguyên tùy chỉnh của bạn bị xóa thì các công cụ hoàn thiện có thể sẽ rất quan trọng để sử dụng.

Hoàn thiệnrs được thêm vào siêu dữ liệu của tài nguyên như được hiển thị Ví dụ 11-16.

*Ví dụ 11-16. Tệp kê khai AcmeNamespace có trình hoàn thiện*

```
apiVersion: tenancy.acme.com/v1alapha1
kind: AcmeNamespace
metadata:
  name: team-x
  finalizers:
  - namespace.finalizer.tenancy.acme.com
spec:
  namespaceName: app-y
  adminUsername: sam
```

Giá trị chuỗi được sử dụng làm công cụ hoàn thiện.

Giá trị chuỗi được sử dụng làm bộ hoàn thiện của bạn không quan trọng đối với bất kỳ thứ gì khác trong hệ thống ngoài bộ điều khiển của bạn. Chỉ cần sử dụng một giá trị duy nhất một cách an toàn trong trường hợp những người kiểm soát khác cần áp dụng các công cụ hoàn thiện cho cùng một tài nguyên. Khi có bất kỳ công cụ hoàn thiện nào trên tài nguyên, máy chủ API sẽ không xóa tài nguyên đó.  Nếu nhận được yêu cầu xóa, thay vào đó, nó sẽ cập nhật tài nguyên để thêm trường `deletionTimestamp` vào siêu dữ liệu của nó.  Bản cập nhật tài nguyên này sẽ kích hoạt sự đối chiếu trong bộ điều khiển của bạn. Việc kiểm tra `deletionTimestamp` này sẽ cần được thêm vào phương thức `Reconcile` của bộ điều khiển của bạn để có thể hoàn thành mọi thao tác xóa trước. Sau khi hoàn tất, bộ điều khiển của bạn có thể xóa bộ hoàn thiện. Điều này sẽ thông báo cho máy chủ API rằng bây giờ nó có thể xóa tài nguyên.

Các ví dụ phổ biến về thao tác xóa trước nằm trong các hệ thống bên ngoài cụm. Trong ví dụ về toán tử Không gian tên, nếu có hệ thống bồi hoàn của công ty theo dõi việc sử dụng Không gian tên và cần được cập nhật khi Không gian tên bị xóa thì trình hoàn thiện có thể nhắc nhà điều hành của bạn cập nhật hệ thống bên ngoài đó trước khi xóa Không gian tên.  Các ví dụ phổ biến khác là khi khối lượng công việc sử dụng các dịch vụ được quản lý, chẳng hạn như cơ sở dữ liệu hoặc bộ lưu trữ đối tượng, như một phần của ngăn xếp ứng dụng.  Khi một phiên bản của ứng dụng bị xóa, các phiên bản dịch vụ được quản lý này cũng có thể cần được dọn sạch.

## Mở rộng Bộ lập lịch

Bộ lập lịch cung cấp chức năng cốt lõi trong Kubernetes.  Một phần quan trọng trong đề xuất giá trị của Kubernetes là tính trừu tượng của nhóm máy để chạy khối lượng công việc. Chính bộ lập lịch sẽ quyết định nơi Pod sẽ chạy. Công bằng mà nói, cùng với kubelet, hai bộ điều khiển này tạo thành trái tim của Kubernetes mà xung quanh đó tất cả những thứ khác được xây dựng.  Bộ lập lịch là một dịch vụ nền tảng nền tảng cho nền tảng ứng dụng của bạn.  Trong phần này chúng ta sẽ khám phá việc tùy chỉnh, mở rộng và thay thế hành vi của bộ lập lịch.

Sẽ rất hữu ích khi ghi nhớ sự tương đồng giữa các thành phần mặt phẳng điều khiển cốt lõi, như bộ lập lịch và các toán tử tùy chỉnh mà chúng ta đã xem xét cho đến nay trong chương này. Trong cả hai trường hợp, chúng ta đang xử lý các bộ điều khiển Kubernetes quản lý tài nguyên Kubernetes. Với các toán tử tùy chỉnh của mình, chúng tôi phát triển các bộ điều khiển tùy chỉnh hoàn toàn mới, trong khi bộ lập lịch là bộ điều khiển cốt lõi được triển khai với mọi cụm Kubernetes.  Với các toán tử tùy chỉnh của mình, chúng tôi thiết kế và tạo các tài nguyên tùy chỉnh mới, trong khi bộ lập lịch quản lý tài nguyên Pod cốt lõi. Chúng tôi nhận thấy hiếm khi người dùng Kubernetes thấy cần mở rộng bộ lập lịch hoặc sửa đổi hành vi của nó. Tuy nhiên, xem xét tầm quan trọng của nó đối với chức năng của cụm, cần phải hiểu rõ cách người lập lịch đưa ra các quyết định lập lịch mà nó đưa ra và cách sửa đổi các quyết định đó nếu có nhu cầu.  Cần phải nhắc lại một lần nữa: phần lớn ưu điểm của Kubernetes là khả năng mở rộng và mô đun hóa của nó. Nếu bạn thấy bộ lập lịch không đáp ứng nhu cầu của mình, bạn có thể sửa đổi hoặc tăng cường hoạt động của nó hoặc thay thế hoàn toàn.

Khi khám phá chủ đề này, chúng ta sẽ xem xét cách người lập lịch trình xác định vị trí chỉ định các Nhóm để chúng ta có thể hiểu những gì liên quan đến từng quyết định lên lịch và sau đó xem cách chúng ta có thể tác động đến những quyết định đó bằng chính sách lập lịch.  Chúng tôi cũng sẽ giải quyết tùy chọn chạy nhiều bộ lập lịch và thậm chí viết bộ lập lịch tùy chỉnh của riêng bạn.

**Extending the Scheduler** **|** **347**

### Vị ngữ và mức độ ưu tiên

Trước khi xem xét cách mở rộng hoặc sửa đổi bộ lập lịch, trước tiên chúng ta cần hiểu cách bộ lập lịch đưa ra quyết định.  Bộ lập lịch sử dụng quy trình gồm hai bước để xác định Nút nào mà Pod sẽ được lên lịch.

Đầu tiên là lọc. Ở bước này, bộ lập lịch sẽ lọc ra các Nút không đủ điều kiện để lưu trữ Pod bằng cách sử dụng một số vị từ. Ví dụ: có một biến vị ngữ kiểm tra xem liệu Pod đang được lên lịch có chấp nhận các vết bẩn của Nút hay không.  Các nút mặt phẳng điều khiển thường sử dụng một vết bẩn để đảm bảo khối lượng công việc thông thường không được lên lịch ở đó. Nếu một Pod không được chấp nhận, mọi Nút bị nhiễm độc sẽ bị lọc ra dưới dạng mục tiêu không đủ điều kiện cho một Pod. Một biến vị ngữ khác sẽ kiểm tra để đảm bảo Nút có đủ tài nguyên CPU và bộ nhớ cho bất kỳ Pod nào yêu cầu giá trị cho các tài nguyên này. Như bạn mong đợi, nếu Nút không có đủ tài nguyên để đáp ứng thông số kỹ thuật của Pod thì nút đó sẽ bị lọc ra dưới dạng máy chủ đủ điều kiện. Khi tất cả các vị từ đã kiểm tra tính đủ điều kiện của Nút, bước lọc đã hoàn tất. Tại thời điểm này, nếu không có Nút đủ điều kiện, Pod sẽ vẫn ở trạng thái `Pending` cho đến khi các điều kiện thay đổi, chẳng hạn như Nút đủ điều kiện mới được thêm vào cụm. Nếu danh sách Nút bao gồm một Nút duy nhất, việc lập lịch trình có thể xảy ra tại thời điểm này. Nếu có nhiều Nút đủ điều kiện, bộ lập lịch sẽ chuyển sang bước thứ hai.

Bước thứ hai là ghi điểm. Bước này sử dụng mức độ ưu tiên để xác định Nút nào *tốt* *nhất* phù hợp với một Pod cụ thể. Một ưu tiên giúp Nút đạt điểm cao hơn là sự hiện diện của hình ảnh vùng chứa đang được Pod sử dụng.  Một ưu tiên khác sẽ chấm điểm Nút cao hơn là không có bất kỳ Pod nào chia sẻ cùng Dịch vụ với Pod đang được lên lịch. Điều đó có nghĩa là bộ lập lịch sẽ cố gắng phân phối các Pod chia sẻ Dịch vụ trên nhiều Nút để cải thiện khả năng chịu lỗi của Nút. Bước tính điểm cũng là nơi `preferred...` quy tắc chung trên Pod được triển khai. Khi kết thúc bước tính điểm, mỗi Nút đủ điều kiện sẽ có một số điểm liên quan.  Nút có điểm cao nhất được coi là phù hợp nhất cho Pod và được lên lịch ở đó.

### Chính sách lập kế hoạch

Chính sách lập lịch được sử dụng để định cấu hình các biến vị ngữ và mức độ ưu tiên mà bộ lập lịch sẽ sử dụng. Bạn có thể ghi tệp cấu hình chứa chính sách lập lịch vào đĩa trên các nút mặt phẳng điều khiển và cung cấp cho bộ lập lịch cờ `--policy-config-file`, nhưng phương pháp ưa thích là sử dụng Bản đồ cấu hình. Cung cấp cho bộ lập lịch cờ `--policy-` `configmap` và sau đó bạn có thể cập nhật chính sách lập lịch thông qua máy chủ API. Lưu ý rằng nếu sử dụng phương pháp ConfigMap, bạn có thể sẽ cần cập nhật `system:kube-scheduler` ClusterRole để thêm quy tắc nhận ConfigMaps.

Tại thời điểm viết bài này, cả cờ `--policy-config-file` và `--policy-configmap` cho bộ lập lịch vẫn hoạt động nhưng chúng được đánh dấu là không được dùng nữa trong tài liệu chính thức. Vì lý do này, nếu bạn đang triển khai hành vi lập lịch tùy chỉnh mới, chúng tôi khuyên bạn nên sử dụng hồ sơ lập lịch trình được thảo luận trong phần tiếp theo thay vì các chính sách được thảo luận ở đây.

Ví dụ: chính sách ConfigMap trong Ví dụ 11-17 sẽ làm cho Nút đủ điều kiện để được Pod lựa chọn với `nodeSelector` nếu Nút đó có nhãn có khóa: `selectable`.

*Ví dụ 11-17. Một ví dụ về ConfigMap xác định pol lập lịch* *icy*

```
apiVersion: v1
kind: ConfigMap
metadata:
  name: scheduler-policy-config
  namespace: kube-system
data:
  policy.cfg: |+
    apiVersion: v1
    kind: Policy
    predicates:
    - name: "PodMatchNodeSelector"
      argument:
        labelsPresence:
          labels:
          - "selectable"
          presence: true
```

Tên tệp mà bộ lập lịch sẽ sử dụng cho các chính sách.

Tên vị từ thực hiện `nodeSelectors`.

Khóa nhãn bạn muốn sử dụng để thêm ràng buộc vào lựa chọn. Trong ví dụ này, nếu một nút không có khóa nhãn này thì Pod sẽ không thể chọn nút đó.

Điều này cho biết nhãn được cung cấp phải có mặt.  Nếu `false` nó cần phải vắng mặt.  Nếu sử dụng cấu hình ví dụ của `presence: true`, Nút không có nhãn `selectable: ""` sẽ không đủ điều kiện để Nhóm lựa chọn.

Với chính sách lập lịch này được áp dụng, một Pod được xác định bằng tệp kê khai trong Ví dụ 11-18 sẽ chỉ được lên lịch cho một Nút đủ điều kiện khi có  *cả hai* `device:` `gpu`*và* nhãn `selectable: ""` hiện diện.

**Extending the Scheduler** **|** **349**

*Ví dụ 11-18. Tệp kê khai Pod sử dụng trường* `nodeSelector` *để lập lịch trực tiếp*

```
apiVersion: v1
kind: Pod
metadata:
  name: terminator
spec:
  containers:
  - image: registry.acme.com/skynet/t1000:v1
    name: terminator
  nodeSelector:
    device: gpu
```

## Lên lịch hồ sơ

Cấu hình lập lịch cho phép bạn bật hoặc tắt các plug-in được biên dịch vào bộ lập lịch. Bạn có thể chỉ định một cấu hình bằng cách chuyển tên tệp tới cờ `--config` khi chạy bộ lập lịch.  Các plugin này triển khai các điểm mở rộng khác nhau bao gồm—nhưng không giới hạn ở—các bước lọc và tính điểm mà chúng tôi đã đề cập trước đó.  Theo kinh nghiệm của chúng tôi, hiếm khi cần thiết phải tùy chỉnh bộ lập lịch theo cách này.  Nhưng nếu bạn thấy cần nó, tài liệu Kubernetes sẽ cung cấp hướng dẫn.

### Nhiều người lập lịch

Cần lưu ý rằng bạn không bị giới hạn ở một bộ lập lịch.  Bạn có thể triển khai bất kỳ số lượng bộ lập lịch nào là bộ lập lịch Kubernetes với các chính sách và cấu hình khác nhau hoặc thậm chí là bộ lập lịch được tạo tùy chỉnh. Nếu chạy nhiều bộ lập lịch, bạn có thể cung cấp `schedulerName` trong thông số kỹ thuật cho một Pod, điều này sẽ xác định bộ lập lịch nào thực hiện việc lập lịch cho Pod đó. Do việc tuân theo mô hình đa lịch trình này ngày càng phức tạp hơn, hãy cân nhắc sử dụng các cụm chuyên dụng cho khối lượng công việc có yêu cầu lập lịch trình chuyên biệt như vậy.

### Bộ lập lịch tùy chỉnh

Trong trường hợp hiếm gặp là bạn không thể sử dụng bộ lập lịch Kubernetes, ngay cả khi sử dụng các chính sách và hồ sơ, bạn vẫn có tùy chọn phát triển và sử dụng bộ lập lịch của riêng mình. Điều này đòi hỏi phải phát triển một bộ điều khiển theo dõi tài nguyên Pod và bất cứ khi nào Pod mới được tạo, hãy xác định nơi Pod sẽ chạy và cập nhật trường `nodeName` cho Pod đó. Mặc dù đây là một phạm vi hẹp nhưng đây không phải là một bài tập đơn giản. Như chúng ta đã thấy trong phần này, bộ lập lịch cốt lõi là một bộ điều khiển phức tạp thường xuyên đánh giá nhiều yếu tố phức tạp khi đưa ra quyết định lập lịch. Nếu yêu cầu của bạn đủ chuyên biệt để yêu cầu một bộ lập lịch tùy chỉnh, có thể bạn sẽ phải bỏ ra nỗ lực kỹ thuật đáng kể để tinh chỉnh hoạt động của nó. Chúng tôi khuyên bạn chỉ nên tiếp tục với phương pháp này nếu bạn đã cạn kiệt các lựa chọn của bạn với bộ lập lịch hiện có và có chuyên môn sâu về Kubernetes để khai thác dự án.

## Tóm tắt

Điều quan trọng là phải hiểu các điểm mở rộng có sẵn với Kubernetes và cách tốt nhất để thêm các dịch vụ nền tảng cần thiết để đáp ứng nhu cầu của người thuê. Nghiên cứu mẫu toán tử và các trường hợp sử dụng toán tử Kubernetes. Nếu bạn nhận thấy nhu cầu cấp thiết về xây dựng toán tử, hãy quyết định bạn sẽ sử dụng công cụ phát triển và ngôn ngữ nào, thiết kế mô hình dữ liệu của tài nguyên tùy chỉnh, sau đó xây dựng bộ điều khiển Kubernetes để quản lý tài nguyên tùy chỉnh đó. Cuối cùng, nếu hành vi của bộ lập lịch mặc định không đáp ứng yêu cầu của bạn, hãy xem xét các chính sách và hồ sơ lập lịch để sửa đổi hành vi của nó.  Trong những trường hợp cực đoan, bạn có tùy chọn phát triển bộ lập lịch tùy chỉnh của riêng mình để thay thế hoặc chạy cùng với bộ lập lịch mặc định. Bằng cách sử dụng các nguyên tắc và thực tiễn được trình bày trong chương này, bạn không còn bị ràng buộc bởi các tiện ích và phần mềm do cộng đồng hoặc nhà cung cấp của công ty bạn cung cấp. Nếu bạn gặp phải các yêu cầu quan trọng mà chưa có giải pháp hiện có, bạn có sẵn các công cụ và hướng dẫn để thêm bất kỳ dịch vụ nền tảng chuyên biệt nào mà doanh nghiệp của bạn có thể yêu cầu.

